const stripe = require('stripe')('sk_test_51RM3RoIoOh77DU0GhHkczSHkKdN74lrI0TZJOcTb1nfcApIXzMo0j0hX3LFxnS2VD7wz5MygkOz2PzI6QXachpqW00EB1DP7u5');

stripe.products.create({
  name: 'Starter Subscription',
  description: '$12/Month subscription',
}).then(product => {
  stripe.prices.create({
    unit_amount: 1200,
    currency: 'usd',
    recurring: {
      interval: 'month',
    },
    product: product.id,
  }).then(price => {
    console.log('Success! Here is your starter subscription product id: ' + product.id);
    console.log('Success! Here is your starter subscription price id: ' + price.id);
  });
});