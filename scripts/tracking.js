import { orders } from "../data/orders.js";
import { loadProductsFetch } from "../data/products.js";
import { getProduct,products } from "../data/products.js";
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js'


 async function renderTrackingInfo(){
  await loadProductsFetch();
  const urlParams= new URLSearchParams(window.location.search);
  const orderId= urlParams.get('orderId');
   const productId = urlParams.get('productId');
  if (!orderId) {
    console.error('❌ No orderId found in URL');
    return;
  }
  const order= orders.find(order=> order.id === orderId);
  
  if (!order){
    console.error('❌ Order not found for ID:', orderId);
    return;
  }
   const orderedProduct = order.products.find(p => p.productId === productId);
  if (!orderedProduct) {
    console.error('❌ Product not found in order:', productId);
    return;
  }
  const trackingInfo = document.querySelector('.order-tracking');
  trackingInfo.innerHTML='';
    
  const product = getProduct(orderedProduct.productId);
  console.log('Found product:', product);

   const deliveryDate = dayjs(orderedProduct.estimatedDeliveryTime);
  const formattedDate = deliveryDate.format('dddd, MMMM D');

  trackingInfo.innerHTML=`
        <a class="back-to-orders-link link-primary" href="orders.html">
          View all orders
        </a>

        <div class="delivery-date">
         ${formattedDate}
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