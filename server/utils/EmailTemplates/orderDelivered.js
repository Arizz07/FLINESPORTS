import escapeHtml from '../escapeHtml.js';

const orderDeliveredTemplate = ({
  name,
  orderId
}) => {

  return `
    <div style="font-family:Arial;padding:20px">

      <h1 style="color:#16a34a;">
        🎉 Order Delivered
      </h1>

      <p>
        Hi ${escapeHtml(name)},
      </p>

      <p>
        Your order has been delivered successfully.
      </p>

      <p>
        <strong>Order ID:</strong>
        ${escapeHtml(orderId)}
      </p>

      <p>
        Thank you for shopping with FlineSports.
      </p>

      <p>
        We'd love to hear your feedback. Feel free to leave a review on your purchased products.
      </p>

      <br/>

      <p>
        Team FlineSports ❤️
      </p>

    </div>
  `;
};

export default orderDeliveredTemplate;