const categoryService = require('../services/categoryService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getAllCategories = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, isActive } = req.query;
    const result = await categoryService.getAllCategories({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      TrangThaiHoatDong: isActive === 'true' ? true : isActive === 'false' ? false : undefined
    });
    
    return sendSuccess(res, 'Lấy danh sách thể loại thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoryService.getCategoryById(id);
    
    if (!category) {
      return sendError(res, 'Không tìm thấy thể loại', 404);
    }
    
    return sendSuccess(res, 'Lấy chi tiết thể loại thành công', category);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, slug, description, icon, displayOrder } = req.body;
    
    if (!name || name.trim() === '') {
      return sendError(res, 'Tên thể loại không được để trống', 400);
    }
    
    const category = await categoryService.createCategory({
      name: name.trim(),
      slug,
      description,
      icon,
      displayOrder: displayOrder || 0
    });
    
    return sendSuccess(res, 'Tạo thể loại thành công', category, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, icon, displayOrder, isActive } = req.body;
    
    if (name && name.trim() === '') {
      return sendError(res, 'Tên thể loại không được để trống', 400);
    }
    
    const category = await categoryService.updateCategory(id, {
      name: name ? name.trim() : undefined,
      description,
      icon,
      displayOrder,
      isActive
    });
    
    return sendSuccess(res, 'Cập nhật thể loại thành công', category);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await categoryService.deleteCategory(id);
    
    return sendSuccess(res, 'Xóa thể loại thành công');
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoryService.toggleCategoryStatus(id);
    
    return sendSuccess(res, 'Cập nhật trạng thái thành công', category);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};
