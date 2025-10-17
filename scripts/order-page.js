import { orders } from "../data/orders.js";
import { formatCurrency } from "./utils/money.js";
import { getProduct , products} from "../data/products.js";
import { loadProductsFetch } from "../data/products.js";
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js'
import { addToCart, cart, updateCartQuantity,clearCart } from "../data/cart.js";


 export async function renderOrders(){
  await loadProductsFetch();
  const ordersGrid= document.querySelector('.orders-grid');  
  ordersGrid.innerHTML='';
  
orders.forEach((order, index)=>{
 let orderHTML=`
        <div class="order-container">
          
          <div class="order-header">
            <div class="order-header-left-section">
              <div class="order-date">
                <div class="order-header-label">Order Placed:</div>
                <div>${dayjs(order.orderTime).format('MMMM D, YYYY')}</div>
              </div>
              <div class="order-total">
                <div class="order-header-label">Total:</div>
                <div>$${formatCurrency(order.totalCostCents)}</div>
              </div>
            </div>

            <div class="order-header-right-section">
              <div class="order-header-label">Order ID:</div>
              <div>${order.id}</div>
            </div>
          </div>
          
      
  `;

  orderHTML+=`<div class="orders-details-grid">`;
  order.products.forEach((orderProduct)=>{ 
    const fullProduct= getProduct(orderProduct.productId);
    if (!fullProduct) {
  console.log('❌ Product not found:', orderProduct.productId);
  return;
    }
    orderHTML+=`
  <div class="order-details-grid">
    <div class="product-image-container">
      <img src="${fullProduct.image}">
    </div>
    <div class="product-details">
      <div class="product-name">${fullProduct.name}</div>
      <div class="product-delivery-date">Arriving on: ${dayjs(orderProduct.estimatedDeliveryTime).format('MMMM D, YYYY')}</div>
      <div class="product-quantity">Quantity: ${orderProduct.quantity}</div>
      <button class="buy-again-button button-primary js-buy-again-button " data-product-id="${fullProduct.id}">
        <img class="buy-again-icon" src="images/icons/buy-again.png">
        <span class="buy-again-message">Buy it again</span>
      </button>
    </div>
    <div class="product-actions">
      <a href="tracking.html?orderId=${order.id}&productId=${orderProduct.productId}">
        <button class="track-package-button button-secondary">
          Track package
        </button>
      </a>
    </div>
  </div>
    `;

  });
   orderHTML += `</div></div>`; 
   ordersGrid.innerHTML += orderHTML;
 
  });
  
}
// Wait for DOM to be ready and products to be loaded
document.addEventListener('DOMContentLoaded', async function() {
  await renderOrders();
  
  console.log('Orders data:', orders);
  console.log('First order structure:', orders[0]);
  
  document.querySelector('.orders-grid').addEventListener("click",(event)=>{
    if(event.target.closest('.js-buy-again-button')){
      const buyButton=event.target.closest('.js-buy-again-button');
      const productId= buyButton.dataset.productId;
      
      addToCart(productId);
      console.log('Product added to cart:', productId);
      updateCartQuantity();
      sendFeedback(buyButton);
    }  
  });
});

export function sendFeedback (button){
const realText= button.innerHTML;
 button.innerHTML= 'product added 🎉';
  button.style.backgroundColor = '#b58004ff';

setTimeout(()=>{
  button.innerHTML= realText;
   button.style.backgroundColor = '';
   const productId = button.dataset.productId;
   clearCart();
    addToCart(productId);
    updateCartQuantity();
   window.location.href='checkout.html';
},1000);

}

  