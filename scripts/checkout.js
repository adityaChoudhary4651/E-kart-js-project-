import { renderOrderSummary } from './checkout/orderSummary.js';
import { renderPaymentSummary } from './checkout/paymentSummary.js';
import { loadProducts, loadProductsFetch } from '../data/products.js';
import '../data/backend-practice.js';

async function loadPage(){
  try{
 await loadProductsFetch();
  } catch(error){
    console.error('Failed to load products:', error);
  }

  renderOrderSummary();
  renderPaymentSummary();
}
loadPage();