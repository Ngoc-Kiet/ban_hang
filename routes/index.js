const router = require('express').Router();

const CategoryModel = require('../models/category');
const OrderModel = require('../models/order');
const OrderStatus = require('../constants/order-status');
const Passport = require('../modules/passport');
const ProductModel = require('../models/product');
const ShoppingCart = require('../modules/shopping-cart');
const ReviewModel = require('../models/review');

const moment = require('moment');
const multer = require('multer');

const uploadReview = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, './public/upload');
    },
    filename: function (req, file, cb) {
      cb(null, `review_${Date.now()}_${file.originalname}`);
    }
  })
});

function getShoppingCart(req) {
  if (req.session.cart) {
    return {
      hasExisted: true,
      cart: new ShoppingCart(req.session.cart)
    };
  }

  return {
    hasExisted: false,
    cart: new ShoppingCart(
      {
        items: {}
      }
    )
  };
}

async function attachRatingsToProducts(products) {
  if (!products || products.length === 0) return products;
  for (let pro of products) {
    const reviews = await ReviewModel.find({ productId: pro.id }).lean();
    let avg = 0;
    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
      avg = (sum / reviews.length).toFixed(1);
    }
    pro.avgRating = Number(avg);
    pro.reviewCount = reviews.length;
  }
  return products;
}

/* GET home page. */
router.get('/', async (req, res) => {
  const model = {
    categories: [],
    products: []
  };
  
  model.categories = await CategoryModel.find(
    {
      isDeleted: false
    }
  ).lean();

  const rawProducts = await ProductModel.find(
    {
      isDeleted: false
    }
  ).lean();
  model.products = await attachRatingsToProducts(rawProducts);

  if (model.categories && model.categories.length > 0 && model.products && model.products.length > 0) {
    for (const x of model.categories) {
      x.counter = 0;

      for (const y of model.products) {
        if (y.categoryId === x.id) {
          x.counter += 1;
        }
      }
    }
  }
  
  res.render('site/index', model);
});

router.get('/huong-dan.html', async (req, res) => {
  res.render('site/huongdan');
});

router.get('/Payment.html', async (req, res) => {
  res.render('site/Payment');
});


router.get('/dangki.html', async (req, res) => {
  res.render('site/dangki');  
});

router.get('/danh-muc/:name.:id.html', async (req, res) => {
  const model = {
    categories: [],
    products: []
  };
  
  model.categories = await CategoryModel.find(
    {
      isDeleted: false
    }
  ).lean();

  const rawProducts = await ProductModel.find(
    {
      categoryId: req.params.id,
      isDeleted: false
    }
  ).lean();
  model.products = await attachRatingsToProducts(rawProducts);
  
  res.render('site/category', model);
});

router.get('/san-pham/:name.:productId.:categoryId.html', async (req, res) => {
  const model = {};
  
  model.data = await ProductModel.findOne(
    {
      id: req.params.productId,
      isDeleted: false
    }
  ).lean();

  if (!model.data || !model.data.id) {
    res.redirect('/');
  }
  else {
    model.products = await ProductModel.find(
      {
        categoryId: model.data.categoryId,
        isDeleted: false,
        id: {
          $ne: model.data.id
        }
      }
    ).limit(10).lean();

    model.category = await CategoryModel.findOne(
      {
        id: model.data.categoryId,
        isDeleted: false
      }
    ).lean();
    
    // Fetch product reviews
    const reviews = await ReviewModel.find({ productId: model.data.id }).sort({ createdAt: -1 }).lean();
    let avgRating = 0;
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      avgRating = (totalRating / reviews.length).toFixed(1);
    }
    model.reviews = reviews;
    model.avgRating = avgRating;

    // Check if user has purchased this product
    let hasPurchased = false;
    if (req.user) {
      const purchaseCount = await OrderModel.count({
        userId: req.user.id,
        isDeleted: false,
        "details.item.id": Number(model.data.id)
      });
      if (purchaseCount > 0) {
        hasPurchased = true;
      }
    }
    model.hasPurchased = hasPurchased;
    
    res.render('site/product', model);
  }
});

router.post('/san-pham/:productId/review', Passport.requireAuth, uploadReview.array('images', 3), async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const userId = req.user.id;

    // Verify purchase
    const purchaseCount = await OrderModel.count({
      userId: userId,
      isDeleted: false,
      "details.item.id": productId
    });

    if (purchaseCount === 0) {
      req.flash('error_msg', 'Bạn chỉ có thể đánh giá những sản phẩm đã đặt mua!');
      return res.redirect('back');
    }

    const rating = Number(req.body.rating);
    const comment = req.body.comment || '';
    const images = [];

    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        images.push(file.filename);
      });
    }

    await ReviewModel.create({
      productId: productId,
      userId: userId,
      fullname: req.user.fullname,
      photo: req.user.photo || '',
      rating: rating,
      comment: comment,
      images: images
    });

    req.flash('response_message', 'Cập nhật đánh giá sản phẩm thành công!');
    res.redirect('back');
  } catch (err) {
    req.flash('error_msg', 'Gửi đánh giá thất bại: ' + err.message);
    res.redirect('back');
  }
});

router.get('/gio-hang.html', async (req, res) => {
  const { hasExisted, cart} = getShoppingCart(req);

  const model = {
    data: cart.getItemList()
  };

  model.products = await ProductModel.find(
    {
      isDeleted: false
    }
  ).lean();
  
  res.render('site/cart', model);
});

router.get('/cart/add/:id', async (req, res) => {
  const docProduct = await ProductModel.findOne(
    {
      id: req.params.id,
      isDeleted: false
    }
  ).lean();

  if (docProduct && docProduct.id) {
    const { response, cart} = getShoppingCart(req);

    cart.addItem(docProduct.id, docProduct);

    req.session.cart = cart;
  }

  res.redirect('/gio-hang.html');
});

router.post('/cart/delete', async (req, res) => {
  const { hasExisted, cart} = getShoppingCart(req);

  if (hasExisted === true) {
    cart.delete(req.body.id);
  }

  req.session.cart = cart;

  res.json({
    isSucceed: true
  });
});

router.post('/cart/update', async (req, res) => {
  const { hasExisted, cart} = getShoppingCart(req);

  if (hasExisted === true) {
    cart.updateQuantity(req.body.id, req.body.quantity);

    req.session.cart = cart;
  }

  res.json({
    isSucceed: true
  });
});

router.get('/dat-hang.html', async (req, res, next, isAdmin = true) => {
  return Passport.requireAuth(req, res, next, false);
}, (req, res) => {
  if (!req.session.cart
      || !req.session.cart.items
      || !req.session.cart.items.length < 1) {
    return res.redirect('/');
  }

  res.render('site/checkout', {
    errors: null
  });
});

router.post('/dat-hang.html', async (req, res, next) => {
  return Passport.requireAuth(req, res, next, false);
}, async (req, res) => {
  const { hasExisted, cart} = getShoppingCart(req);

  if (hasExisted === false) {
    return res.redirect('/');
  }

  const createData = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    msg: req.body.message,
    total: 0,
    status: req.body.payment === 'ATM' ? OrderStatus.paid : OrderStatus.submit,
    ship: req.body.ship,
    payment: req.body.payment,
    isDeleted: false,
    userId: req.user.id
  };

  createData.createdAt = moment();
  createData.details = cart.getItemList();

  for (const detail of createData.details) {
    if (detail) {
      createData.total += detail.price;
    }
  }

  await OrderModel.create(createData);

  req.session.cart = {
    items: {}
  };

  res.redirect('/');
});

router.post('/menu', async (req, res) => {
  const lstCategory = await CategoryModel.find(
    {
      isDeleted: false
    }
  ).lean();

  if (lstCategory) {
    res.json(lstCategory);
  }
});

router.get('/tim-kiem.html', async (req, res) => {
  const model = {
    categories: [],
    products: []
  };

  const query = {
    isDeleted: false
  };

  if (req.query.keyword && req.query.keyword.length > 0) {
    query.name = RegExp(req.query.keyword, 'i');
  }

  const rawProducts = await ProductModel.find(query).lean();
  model.products = await attachRatingsToProducts(rawProducts);
  
  model.categories = await CategoryModel.find(
    {
      isDeleted: false
    }
  ).lean();
  
  res.render('site/tim-kiem', model);
});

router.get('/huong-dan.html', async (req, res) => {
  res.render('site/huongdan');
});

router.get('/security.html', async (req, res) => {
  res.render('site/security');
});


module.exports = router;
