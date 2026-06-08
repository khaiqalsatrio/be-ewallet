import { Injectable } from '@nestjs/common';

@Injectable()
export class NotificationService {
  async sendPushNotification(userId: string, message: string) {
    // TODO: Send FCM notification
    console.log(`Push to ${userId}: ${message}`);
  }

  async sendEmailReceipt(email: string, transactionId: string) {
    // TODO: Send email
    console.log(`Email to ${email} for tx ${transactionId}`);
  }
}
