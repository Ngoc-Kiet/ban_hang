const mongoose = require('mongoose');

const Model = new mongoose.Schema(
  {
    id: Number,
    productId: Number,
    userId: Number,
    fullname: String,
    photo: String,
    rating: Number,
    comment: String,
    images: [String],
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    collection: 'review'
  }
);

Model.plugin(require('../modules/auto-increment').getInstance().plugin, {
  model: 'review',
  field: 'id'
});

module.exports = mongoose.model('review', Model);
