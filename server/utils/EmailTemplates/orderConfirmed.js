import escapeHtml from '../escapeHtml.js';

const orderConfirmedTemplate = ({
  name,
  orderId
}) => {

  return `
    <div style="font-family:Arial;padding:20px">

      <h1 style="color:#2563eb;">
        ✅ Order Confirmed
      </h1>

      <p>
        Hi ${escapeHtml(name)},
      </p>

      <p>
        Your order has been confirmed by our team and is now being prepared for shipment.
      </p>

      <p>
        <strong>Order ID:</strong>
        ${escapeHtml(orderId)}
      </p>

      <p>
        We'll notify you as soon as your order ships.
      </p>

      <br/>

      <p>
        Team FlineSports 🏆
      </p>

    </div>
  `;
};

export default orderConfirmedTemplate;