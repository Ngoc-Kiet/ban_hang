const router = require('express').Router();

const BcryptJs = require('bcryptjs');
const Passport = require('../modules/passport');
const UserModel = require('../models/user');
const UserRole = require('../constants/user-role');

router.get('/dang-nhap.html', (req, res) => {
  const model = {
    callbackUrl: '/dang-nhap.html'
  };

  if (req.query.returnUrl && req.query.returnUrl.length > 0) {
    model.callbackUrl = `${model.callbackUrl}?returnUrl=${req.query.returnUrl}`;
  }

  res.render('site/login', model);
});

router.post('/dang-nhap.html', Passport.auth(), (req, res) => {
  let sReturnUrl = undefined;

  if (req.query.returnUrl && req.query.returnUrl.length > 0) {
    sReturnUrl = decodeURI(req.query.returnUrl);
  }
  
  if (req.user) {
    const isAdminLogin = sReturnUrl && sReturnUrl.startsWith('/admin');
    if (isAdminLogin) {
      req.session.adminUserId = req.user.id;
    } else {
      req.session.customerUserId = req.user.id;
    }
  }

  if (!sReturnUrl) {
    return res.redirect('/');
  }
  else {
    return res.redirect(sReturnUrl);
  }
});

router.get('/dang-xuat.html', (req, res) => {
  const isAdminLogout = req.query.returnUrl && req.query.returnUrl.startsWith('/admin');
  if (isAdminLogout) {
    if (req.session) req.session.adminUserId = null;
  } else {
    if (req.session) req.session.customerUserId = null;
  }
  req.logout();
  res.redirect('/dang-nhap.html');
});

router.get('/dang-ky.html', (req, res) => {
  res.render('site/register', {
    errors: null
  });
});

router.post('/dang-ky.html', async (req, res) => {
  const respData = {
    isSucceed: false,
    errors: null,
    message: 'Thất bại'
  };

  if (req.isAuthenticated() === false) {
    req.checkBody('fullname', 'Họ tên không được rỗng').notEmpty();

    req.checkBody('fullname', 'Họ tên từ 6 đến 30 ký tự').isLength({
      min:6,
      max:30
    });

    req.checkBody('email', 'Email không được rỗng').notEmpty();

    req.checkBody('email', 'Định dạng Email không hợp lệ').isEmail();

    req.checkBody('password', 'Mật khẩu không được rỗng').notEmpty();
    req.checkBody('password', 'Mật khẩu phải lớn hơn 6 kí tự').isLength({
      min:6,
      
    });

    req.checkBody('repassword', 'Mật khẩu nhập lại không được rỗng').notEmpty();

    respData.errors = req.validationErrors();
  
    if (respData.errors) {
      // return res.render('site/register', {
      //   errors
      // });
      return res.json(respData);
    }
    else if (req.body.password !== req.body.repassword) {
      // return res.render('site/register', {
      //   errors: [
      //     {
      //       msg: 'Mật khẩu không hợp lệ'
      //     }
      //   ]
      // });
      respData.errors = [
        {
          msg: 'Mật khẩu không hợp lệ'
        }
      ];

      return res.json(respData);
    }

    const sEmail = req.body.email.trim().toLowerCase();
    
    const lst = await UserModel.find(
      {
        email: sEmail
      }
    ).lean();

    if (lst && lst.length > 0) {
      // return res.render('site/register', {
      //   errors: [
      //     {
      //       msg: 'Email đã tồn tại'
      //     }
      //   ]
      // });
      respData.errors = [
        {
          msg: 'Email đã tồn tại'
        }
      ];
      
      return res.json(respData);
    }
    
    const sHashSalt = BcryptJs.genSaltSync(16);

    const sPassword = BcryptJs.hashSync(req.body.password, sHashSalt);
    
    await UserModel.create(
      {
        fullname: req.body.fullname,
        email: sEmail,
        password: sPassword,
        roles: [
          UserRole.customer
        ]
      }
    );

    // req.flash('response_message', 'Đã Đăng Ký Thành Công');
    respData.isSucceed = true;
    respData.message = 'Thành công';
  }
  
  // return res.redirect('/');
  // return res.render('site/register', {
  //   errors: [
  //     {
  //       msg: '11111111111111'
  //     }
  //   ]
  // });
  return res.json(respData);
});

const multer  = require('multer');
const upload = multer(
  {
    storage:  multer.diskStorage({
      destination: function (req, file, cb) {
        cb(null, './public/upload');
      },
      filename: function (req, file, cb) {
        cb(null, `${Date.now()}_${file.originalname}`);
      }
    })
  }
);
const OrderModel = require('../models/order');

router.get('/profile.html', Passport.requireAuth, async (req, res) => {
  try {
    const orders = await OrderModel.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    res.render('site/profile', {
      orders: orders
    });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
});

router.post('/profile.html', Passport.requireAuth, upload.single('photo'), async (req, res) => {
  try {
    const updateData = {
      fullname: req.body.fullname,
      phone: req.body.phone,
      address: req.body.address
    };

    if (req.file) {
      updateData.photo = req.file.filename;
    }

    await UserModel.findOneAndUpdate(
      { id: req.user.id },
      { $set: updateData }
    );

    // Update req.user so that header view renders latest data immediately
    req.user.fullname = updateData.fullname;
    req.user.phone = updateData.phone;
    req.user.address = updateData.address;
    if (updateData.photo) {
      req.user.photo = updateData.photo;
    }

    req.flash('response_message', 'Cập nhật thông tin tài khoản thành công!');
    res.redirect('/profile.html');
  } catch (err) {
    req.flash('error_msg', 'Có lỗi xảy ra: ' + err.message);
    res.redirect('/profile.html');
  }
});

module.exports = router;
