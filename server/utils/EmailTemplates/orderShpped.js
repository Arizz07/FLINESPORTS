import escapeHtml from '../escapeHtml.js';

const orderShippedTemplate = ({
  name,
  orderId
}) => {

  return `
    <div style="font-family:Arial;padding:20px">

      <h1 style="color:#f97316;">
        📦 Order Shipped
      </h1>

      <p>
        Hi ${escapeHtml(name)},
      </p>

      <p>
        Great news! Your order has been shipped and is on its way.
      </p>

      <p>
        <strong>Order ID:</strong>
        ${escapeHtml(orderId)}
      </p>

      <p>
        We hope it reaches you soon.
      </p>

      <br/>

      <p>
        Team FlineSports 🏆
      </p>

    </div>
  `;
};

export default orderShippedTemplate;