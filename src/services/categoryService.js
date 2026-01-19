const { Category } = require('../models');
const { Op } = require('sequelize');

// Helper: Map Category to English
const mapCategory = (category) => {
  if (!category) return null;
  const data = category.toJSON ? category.toJSON() : category;
  return {
    id: data.MaDanhMuc,
    name: data.TenDanhMuc,
    slug: data.Slug,
    description: data.MoTa,
    displayOrder: data.ThuTuHienThi,
    isActive: data.TrangThaiHoatDong,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat
  };
};

exports.getAllCategories = async function(options = {}) {
  const { page = 1, limit = 20, search, isActive } = options;
  const where = {};

  if (search) {
    where[Op.or] = [
      { TenDanhMuc: { [Op.like]: `%${search}%` } },
      { Slug: { [Op.like]: `%${search}%` } }
    ];
  }

  if (isActive !== undefined) {
    where.TrangThaiHoatDong = isActive;
  }

  const offset = (page - 1) * limit;

  const { rows, count } = await Category.findAndCountAll({
    where,
    order: [['ThuTuHienThi', 'ASC']],
    limit,
    offset
  });

  return {
    categories: rows.map(cat => mapCategory(cat)),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getCategoryById = async (id) => {
  const category = await Category.findByPk(id);
  return mapCategory(category);
};

exports.createCategory = async (data) => {
  // Tạo slug từ tên
  const slug = data.Slug || data.TenDanhMuc
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');

  const existingCategory = await Category.findOne({ where: { Slug: slug } });
  if (existingCategory) {
    throw new Error('Thể loại với slug này đã tồn tại');
  }

  const category = await Category.create({
    TenDanhMuc: data.TenDanhMuc,
    Slug: slug,
    MoTa: data.MoTa,
    ThuTuHienThi: data.ThuTuHienThi || 0,
    TrangThaiHoatDong: data.TrangThaiHoatDong !== undefined ? data.TrangThaiHoatDong : true
  });
  
  return mapCategory(category);
};

exports.updateCategory = async (id, data) => {
  const category = await Category.findByPk(id);
  if (!category) {
    throw new Error('Không tìm thấy thể loại');
  }

  // Nếu cập nhật tên, tạo lại slug
  if (data.TenDanhMuc && data.TenDanhMuc !== category.TenDanhMuc) {
    const newSlug = data.Slug || data.TenDanhMuc
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '');

    const existingCategory = await Category.findOne({
      where: {
        Slug: newSlug,
        MaDanhMuc: { [Op.ne]: id }
      }
    });

    if (existingCategory) {
      throw new Error('Thể loại với slug này đã tồn tại');
    }

    data.Slug = newSlug;
  }

  await category.update(data);
  return mapCategory(category);
};

exports.deleteCategory = async (id) => {
  const category = await Category.findByPk(id);
  if (!category) {
    throw new Error('Không tìm thấy thể loại');
  }

  return await category.destroy();
};

exports.toggleCategoryStatus = async (id) => {
  const category = await Category.findByPk(id);
  if (!category) {
    throw new Error('Không tìm thấy thể loại');
  }

  await category.update({
    TrangThaiHoatDong: !category.TrangThaiHoatDong
  });
  
  return mapCategory(category);
};
