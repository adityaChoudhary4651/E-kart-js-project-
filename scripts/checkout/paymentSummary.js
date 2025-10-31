import { cart } from "../../data/cart.js";
import { getProduct } from "../../data/products.js";
import { getDeliveryOption } from "../../data/deliveryOptions.js";
import { formatCurrency } from "../utils/money.js";
import { orders, addOrder } from "../../data/orders.js";

export function renderPaymentSummary(){
  let productPriceCents=0;
  let shippingPriceCents=0;
  cart.forEach((cartItem)=>{
    const product= getProduct(cartItem.productId);
    productPriceCents+= product.priceCents * cartItem.quantity;
    const deliveryOption =getDeliveryOption(cartItem.deliveryOptionId);
    shippingPriceCents+=deliveryOption.priceCents;
  });

  const totalBeforeTaxCents= productPriceCents+shippingPriceCents;
  const taxCents = totalBeforeTaxCents*0.1;
  const totalCents= totalBeforeTaxCents+taxCents;

  const paymentSummaryHTML=`
    <div class="payment-summary-title">
      Order Summary
    </div>

    <div class="payment-summary-row">
      <div>Items (3):</div>
      <div class="payment-summary-money">
      $${formatCurrency(productPriceCents)}
      </div>
    </div>

    <div class="payment-summary-row">
      <div>Shipping &amp; handling:</div>
      <div class="payment-summary-money">
      $${formatCurrency(shippingPriceCents)}
      </div>
    </div>

    <div class="payment-summary-row subtotal-row">
      <div>Total before tax:</div>
      <div class="payment-summary-money">
      $${formatCurrency(totalBeforeTaxCents)}
      </div>
    </div>

    <div class="payment-summary-row">
      <div>Estimated tax (10%):</div>
      <div class="payment-summary-money">
      $${formatCurrency(taxCents)}
      </div>
    </div>

    <div class="payment-summary-row total-row">
      <div>Order total:</div>
      <div class="payment-summary-money">
      $${formatCurrency(totalCents)}
      </div>
    </div>

    <button class="place-order-button js-place-order button-primary">
      Place your order 
    </button>
  `;
  
  document.querySelector('.js-payment-summary').innerHTML=paymentSummaryHTML;
  
  document.querySelector('.js-place-order').addEventListener('click',async ()=>{
    try{
      const response= await fetch ('https://supersimplebackend.dev/orders',{
        method:'POST',
        headers:{
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cart : cart
        })
      });
      
      const order = await response.json();
      addOrder(order);
      
      // Show attractive success alert
      showSuccessAlert();

    } catch(error){
      console.error('Failed to place order:', error);
      // Show attractive error alert
      showErrorAlert();
    }
  });
}

// Attractive Alert Functions
function showSuccessAlert() {
  const alertHTML = `
    <div class="custom-alert-overlay" id="successAlert">
      <div class="custom-alert success-alert">
        <div class="alert-icon">🎉</div>
        <h3 class="alert-title">Order Placed Successfully!</h3>
        <p class="alert-message">Thank you for your purchase. Redirecting to orders...</p>
        <div class="alert-progress"></div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', alertHTML);
  
  // Auto redirect after 3 seconds
  setTimeout(() => {
    window.location.href = 'orders.html';
  }, 3000);
}

function showErrorAlert() {
  const alertHTML = `
    <div class="custom-alert-overlay" id="errorAlert">
      <div class="custom-alert error-alert">
        <div class="alert-icon">❌</div>
        <h3 class="alert-title">Order Failed</h3>
        <p class="alert-message">Failed to place order. Please try again.</p>
        <button class="alert-button" onclick="this.closest('.custom-alert-overlay').remove()">OK</button>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', alertHTML);
}