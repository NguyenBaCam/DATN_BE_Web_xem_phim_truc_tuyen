/**
 * Analytics Utility - Command line tool để xem thống kê activities
 * Usage: node scripts/analytics-cli.js [command] [options]
 * 
 * Commands:
 *   stats [days]        - Get activity summary
 *   subscriptions       - Get subscription statistics
 *   payments            - Get payment statistics
 *   popularity          - Get plan popularity ranking
 *   clear               - Clear all activity logs (WARNING!)
 */

const { ActivityLog } = require('../src/models');
const { Op } = require('sequelize');
const Table = require('cli-table3');

const args = process.argv.slice(2);
const command = args[0] || 'stats';
const days = parseInt(args[1]) || 30;

const getDaysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US').format(num);
};

async function getActivityStats(days) {
  try {
    console.log(`\n📊 Activity Summary (Last ${days} days)\n`);
    
    const dateFrom = getDaysFromNow(days);
    const logs = await ActivityLog.findAll({
      where: {
        createdAt: {
          [Op.gte]: dateFrom
        }
      },
      attributes: ['action', 'module', 'userId'],
      raw: true
    });

    const summary = {};
    logs.forEach(log => {
      if (!summary[log.module]) {
        summary[log.module] = {};
      }
      if (!summary[log.module][log.action]) {
        summary[log.module][log.action] = 0;
      }
      summary[log.module][log.action]++;
    });

    // Display in table format
    Object.entries(summary).forEach(([module, actions]) => {
      const table = new Table({
        head: ['Action', 'Count'],
        colWidths: [30, 15],
        style: { head: ['cyan'], border: ['grey'] }
      });

      Object.entries(actions).forEach(([action, count]) => {
        table.push([action, formatNumber(count)]);
      });

      console.log(`\n🔹 ${module}`);
      console.log(table.toString());
    });

    console.log(`\n📈 Total Events: ${formatNumber(logs.length)}\n`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function getSubscriptionStats() {
  try {
    console.log('\n📋 Subscription Statistics (Last 30 days)\n');
    
    const dateFrom = getDaysFromNow(30);
    const logs = await ActivityLog.findAll({
      where: {
        module: 'SUBSCRIPTIONS',
        createdAt: {
          [Op.gte]: dateFrom
        }
      },
      attributes: ['action', 'details'],
      raw: true
    });

    const stats = {
      totalViews: logs.filter(l => l.action === 'PRICING_PAGE_VIEW').length,
      plansSelected: logs.filter(l => l.action === 'PLAN_SELECTED').length,
      upgradeAttempts: logs.filter(l => l.action === 'UPGRADE_ATTEMPT').length,
      selectedByPlan: {}
    };

    logs.forEach(log => {
      if (log.action === 'PLAN_SELECTED' && log.details) {
        try {
          const details = typeof log.details === 'string' ? JSON.parse(log.details) : log.details;
          const planName = details.planName || 'Unknown';
          stats.selectedByPlan[planName] = (stats.selectedByPlan[planName] || 0) + 1;
        } catch (e) {}
      }
    });

    const table = new Table({
      head: ['Metric', 'Value'],
      colWidths: [30, 15],
      style: { head: ['cyan'], border: ['grey'] }
    });

    table.push(['Pricing Page Views', formatNumber(stats.totalViews)]);
    table.push(['Plans Selected', formatNumber(stats.plansSelected)]);
    table.push(['Upgrade Attempts', formatNumber(stats.upgradeAttempts)]);

    console.log(table.toString());

    if (Object.keys(stats.selectedByPlan).length > 0) {
      console.log('\n📊 Plans Selected Breakdown:');
      const planTable = new Table({
        head: ['Plan', 'Count', 'Percentage'],
        colWidths: [20, 15, 15],
        style: { head: ['green'], border: ['grey'] }
      });

      const total = stats.plansSelected;
      Object.entries(stats.selectedByPlan).forEach(([plan, count]) => {
        const percentage = ((count / total) * 100).toFixed(1) + '%';
        planTable.push([plan, formatNumber(count), percentage]);
      });

      console.log(planTable.toString());
    }

    console.log('\n');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function getPaymentStats() {
  try {
    console.log('\n💳 Payment Statistics (Last 30 days)\n');
    
    const dateFrom = getDaysFromNow(30);
    const logs = await ActivityLog.findAll({
      where: {
        module: 'PAYMENTS',
        createdAt: {
          [Op.gte]: dateFrom
        }
      },
      attributes: ['action'],
      raw: true
    });

    const stats = {
      totalInitiated: logs.filter(l => l.action === 'PAYMENT_INITIATED').length,
      completed: logs.filter(l => l.action === 'PAYMENT_COMPLETED').length,
      failed: logs.filter(l => l.action === 'PAYMENT_FAILED').length,
      cancelled: logs.filter(l => l.action === 'PAYMENT_CANCELLED').length
    };

    const successRate = stats.totalInitiated > 0 
      ? ((stats.completed / stats.totalInitiated) * 100).toFixed(2)
      : 0;

    const table = new Table({
      head: ['Status', 'Count', 'Rate'],
      colWidths: [20, 15, 15],
      style: { head: ['cyan'], border: ['grey'] }
    });

    table.push(['Initiated', formatNumber(stats.totalInitiated), '100%']);
    table.push(['Completed', formatNumber(stats.completed), successRate + '%'];
    table.push(['Failed', formatNumber(stats.failed), ((stats.failed / stats.totalInitiated) * 100).toFixed(2) + '%'];
    table.push(['Cancelled', formatNumber(stats.cancelled), ((stats.cancelled / stats.totalInitiated) * 100).toFixed(2) + '%'];

    console.log(table.toString());
    console.log(`\n✅ Success Rate: ${successRate}%\n`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function getPlanPopularity() {
  try {
    console.log('\n⭐ Plan Popularity Ranking (Last 30 days)\n');
    
    const dateFrom = getDaysFromNow(30);
    const logs = await ActivityLog.findAll({
      where: {
        module: 'SUBSCRIPTIONS',
        action: 'PLAN_SELECTED',
        createdAt: {
          [Op.gte]: dateFrom
        }
      },
      attributes: ['details'],
      raw: true
    });

    const planStats = {};
    logs.forEach(log => {
      if (log.details) {
        try {
          const details = typeof log.details === 'string' ? JSON.parse(log.details) : log.details;
          const planName = details.planName || 'Unknown';
          planStats[planName] = (planStats[planName] || 0) + 1;
        } catch (e) {}
      }
    });

    const sorted = Object.entries(planStats)
      .sort((a, b) => b[1] - a[1]);

    if (sorted.length === 0) {
      console.log('No plan selection data available\n');
      return;
    }

    const table = new Table({
      head: ['Rank', 'Plan', 'Count', 'Percentage'],
      colWidths: [8, 25, 15, 15],
      style: { head: ['yellow'], border: ['grey'] }
    });

    const total = logs.length;
    sorted.forEach((entry, index) => {
      const [plan, count] = entry;
      const percentage = ((count / total) * 100).toFixed(1) + '%';
      table.push([index + 1, plan, formatNumber(count), percentage]);
    });

    console.log(table.toString());
    console.log(`\nTotal Selections: ${formatNumber(total)}\n`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function clearLogs() {
  try {
    const confirm = require('prompt-sync')();
    const answer = confirm('\n⚠️  WARNING: This will delete ALL activity logs! Type "yes" to confirm: ');
    
    if (answer.toLowerCase() === 'yes') {
      await ActivityLog.destroy({ where: {}, force: true });
      console.log('\n✅ All activity logs cleared!\n');
    } else {
      console.log('\n❌ Operation cancelled\n');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function main() {
  try {
    switch (command) {
      case 'stats':
        await getActivityStats(days);
        break;
      case 'subscriptions':
        await getSubscriptionStats();
        break;
      case 'payments':
        await getPaymentStats();
        break;
      case 'popularity':
        await getPlanPopularity();
        break;
      case 'clear':
        await clearLogs();
        break;
      case 'help':
        console.log(`
Usage: node scripts/analytics-cli.js [command] [options]

Commands:
  stats [days]        - Get activity summary (default: 30 days)
  subscriptions       - Get subscription statistics
  payments            - Get payment statistics
  popularity          - Get plan popularity ranking
  clear               - Clear all activity logs
  help                - Show this help message

Examples:
  node scripts/analytics-cli.js stats
  node scripts/analytics-cli.js stats 7
  node scripts/analytics-cli.js subscriptions
  node scripts/analytics-cli.js popularity
        `);
        break;
      default:
        console.log(`Unknown command: ${command}\nRun with "help" for usage information`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

main();
