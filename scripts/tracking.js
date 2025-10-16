import { orders } from "../data/orders.js";
import { loadProductsFetch } from "../data/products.js";
import { getProduct,products } from "../data/products.js";
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js'


 async function renderTrackingInfo(){
  await loadProductsFetch();
  const trackingInfo = document.querySelector('.order-tracking');
  trackingInfo.innerHTML='';
 console.log('Orders data:', orders);
  console.log('First order:', orders[0]);
  const firstOrder= orders[0];
  console.log('First order products:', firstOrder.products);
  
  // ADD THIS CODE TO GET REAL PRODUCT DATA
  const orderedProduct = firstOrder.products[0];
  const product = getProduct(orderedProduct.productId);
  console.log('Found product:', product);

   const deliveryDate = dayjs(firstOrder.estimatedDeliveryTime);
  const formattedDate = deliveryDate.format('dddd, MMMM D');

  trackingInfo.innerHTML=`
        <a class="back-to-orders-link link-primary" href="orders.html">
          View all orders
        </a>

        <div class="delivery-date">
          Arriving on Monday, ${formattedDate}
        </div>

        <div class="product-info">
         ${product.name}
        </div>

        <div class="product-info">
          Quantity: ${orderedProduct.quantity}
        </div>
         <img class="product-image" src="${product.image}">

        <div class="progress-labels-container">
          <div class="progress-label">
            Preparing
          </div>
          <div class="progress-label current-status">
            Shipped
          </div>
          <div class="progress-label">
            Delivered
          </div>
        </div>

        <div class="progress-bar-container">
          <div class="progress-bar"></div>
        
   `;
};
document.addEventListener('DOMContentLoaded', function() {
  renderTrackingInfo();
});