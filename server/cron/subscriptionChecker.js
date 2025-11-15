const cron = require('node-cron');
const moment = require('moment');
const Post = require('../models/properties');

// Daily at midnight
cron.schedule('0 0 * * *', async () => {
  try {
    const cutoffDate = moment().subtract(1, 'month').toDate();
    console.log('CRON Job Running - Cutoff date:', cutoffDate);

    // Unpublish expired posts by marking them as rejected
    const expiredPosts = await Post.find({
      dateListed: { $lt: cutoffDate },
      approvalStatus: 'accepted',
    });

    if (expiredPosts.length) {
      const result = await Post.updateMany(
        {
          dateListed: { $lt: cutoffDate },
          approvalStatus: 'accepted',
        },
        {
          approvalStatus: 'rejected',
          unpublishedReason: 'expired',
        }
      );
      console.log(`Expired posts updated: ${result.modifiedCount}`);
    } else {
      console.log('No expired posts to update.');
    }

  } catch (err) {
    console.error('Error in CRON job:', err);
  }
});