import escapeHtml from '../escapeHtml.js';

const orderPlacedTemplate = ({
  name,
  phone,
  items,
  orderId,
  totalAmount
}) => {

  const productList = items
    .map(item => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eee;">
          ${escapeHtml(item.pr_name)}
        </td>

        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">
          ₹${escapeHtml(item.price)}
        </td>
      </tr>
    `)
    .join("");

  return `
    <div style="
      font-family:Arial,sans-serif;
      max-width:600px;
      margin:auto;
      padding:20px;
      color:#333;
    ">

      <h1 style="color:#f97316;">
        🏆 FlineSports
      </h1>

      <h2>
        Order Confirmed 🎉
      </h2>

      <p>
        Hi <strong>${escapeHtml(name)}</strong>,
      </p>

      <p>
        Thank you for shopping with FlineSports.
        Your order has been placed successfully.
      </p>

      <p>
        <strong>Order ID:</strong>
        ${escapeHtml(orderId)}
      </p>

      <table
        width="100%"
        cellspacing="0"
        cellpadding="0"
        style="
          margin-top:20px;
          border-collapse:collapse;
        "
      >

        <thead>
          <tr style="background:#f5f5f5;">
            <th style="padding:10px;text-align:left;">
              Product
            </th>

            <th style="padding:10px;text-align:right;">
              Price
            </th>
          </tr>
        </thead>

        <tbody>
          ${productList}
        </tbody>

      </table>

      <div style="
        margin-top:20px;
        padding:15px;
        background:#fafafa;
        border-radius:10px;
      ">
        <p style="
          font-size:18px;
          font-weight:bold;
          color:#f97316;
        ">
        Phone : ${escapeHtml(phone)}
        </p>
        <p style="
          font-size:18px;
          font-weight:bold;
          color:#f97316;
        ">
          Total: ₹${escapeHtml(totalAmount)}
        </p>

      </div>

      <p style="margin-top:25px;">
        We will notify you once your order is shipped.
      </p>

      <p>
        Thanks for choosing FlineSports ❤️
      </p>

    </div>
  `;
};

export default orderPlacedTemplate;