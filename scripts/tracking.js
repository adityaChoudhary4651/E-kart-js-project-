import { orders } from "../data/orders.js";
import { loadProductsFetch } from "../data/products.js";
import { getProduct, products } from "../data/products.js";
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js'

async function renderTrackingInfo(){
  await loadProductsFetch();
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('orderId');
  const productId = urlParams.get('productId');
  
  if (!orderId) {
    console.error('❌ No orderId found in URL');
    return;
  }

  const order = orders.find(order => order.id === orderId);
  if (!order){
    console.error('❌ Order not found for ID:', orderId);
    return;
  }

  const orderedProduct = order.products.find(p => p.productId === productId);
  if (!orderedProduct) {
    console.error('❌ Product not found in order:', productId);
    return;
  }

  const product = getProduct(orderedProduct.productId);
  console.log('Found product:', product);

  const deliveryDate = dayjs(orderedProduct.estimatedDeliveryTime);
  const today = dayjs();
  const daysUntilDelivery = deliveryDate.diff(today, 'day');
  
  // Format dates for display
  const formattedDeliveryDate = deliveryDate.format('dddd, MMMM D');
  const orderDate = deliveryDate.subtract(3, 'day'); // Assuming order was placed 3 days before delivery
  const shippedDate = deliveryDate.subtract(2, 'day');
  const outForDeliveryDate = deliveryDate.subtract(1, 'day');

  // Update the main content with dynamic data
  updateTrackingContent(order, orderedProduct, product, {
    deliveryDate: formattedDeliveryDate,
    orderDate: orderDate.format('MMM D'),
    shippedDate: shippedDate.format('MMM D'),
    outForDeliveryDate: outForDeliveryDate.format('MMM D'),
    deliveryDay: deliveryDate.format('MMM D'),
    daysUntilDelivery
  });

  // Update progress based on delivery status
  updateProgressStatus(daysUntilDelivery);
  
  // Update timeline with dynamic dates
  updateTimeline(orderDate, shippedDate, outForDeliveryDate, deliveryDate);
}

function updateTrackingContent(order, orderedProduct, product, dates) {
  // Update delivery date
  const deliveryDateElement = document.querySelector('.delivery-date');
  if (deliveryDateElement) {
    if (dates.daysUntilDelivery <= 0) {
      deliveryDateElement.textContent = 'Delivered Today';
    } else if (dates.daysUntilDelivery === 1) {
      deliveryDateElement.textContent = 'Arriving Tomorrow';
    } else {
      deliveryDateElement.textContent = `Arriving ${dates.deliveryDate}`;
    }
  }

  // Update product info
  const productInfoElement = document.querySelector('.product-info');
  if (productInfoElement) {
    productInfoElement.textContent = `${product.name} - Quantity: ${orderedProduct.quantity} | Order #${order.id.slice(0, 8)}`;
  }

  // Update product image
  const productImage = document.querySelector('.product-image');
  if (productImage) {
    productImage.src = product.image;
    productImage.alt = product.name;
  }

  // Update progress dates
  const progressDates = document.querySelectorAll('.progress-date');
  if (progressDates.length >= 4) {
    progressDates[0].textContent = dates.orderDate; // Ordered
    progressDates[1].textContent = dates.shippedDate; // Shipped
    progressDates[2].textContent = dates.daysUntilDelivery <= 1 ? 'Today' : dates.outForDeliveryDate; // Out for delivery
    progressDates[3].textContent = dates.deliveryDay; // Delivered
  }

  // Update package details
  updatePackageDetails(order, product, orderedProduct);
}

function updateProgressStatus(daysUntilDelivery) {
  const progressLabels = document.querySelectorAll('.progress-label');
  const progressBar = document.querySelector('.progress-bar');
  const currentStatus = document.querySelector('.current-status');

  // Reset all labels
  progressLabels.forEach(label => {
    label.classList.remove('completed', 'active');
  });

  // Update progress based on days until delivery
  if (daysUntilDelivery <= 0) {
    // Delivered
    progressLabels.forEach(label => label.classList.add('completed'));
    progressLabels[3].classList.add('active');
    if (progressBar) progressBar.style.width = '100%';
    if (currentStatus) currentStatus.textContent = '✅ Delivered - Your package has been delivered';
  } else if (daysUntilDelivery <= 1) {
    // Out for delivery
    progressLabels[0].classList.add('completed');
    progressLabels[1].classList.add('completed');
    progressLabels[2].classList.add('completed', 'active');
    if (progressBar) progressBar.style.width = '75%';
    if (currentStatus) currentStatus.textContent = '🚚 Out for delivery - Your package is with the delivery driver';
  } else if (daysUntilDelivery <= 2) {
    // Shipped
    progressLabels[0].classList.add('completed');
    progressLabels[1].classList.add('completed', 'active');
    if (progressBar) progressBar.style.width = '50%';
    if (currentStatus) currentStatus.textContent = '📦 Shipped - Your order is on its way';
  } else {
    // Preparing
    progressLabels[0].classList.add('completed', 'active');
    if (progressBar) progressBar.style.width = '25%';
    if (currentStatus) currentStatus.textContent = '📦 Preparing - We are getting your order ready';
  }
}

function updateTimeline(orderDate, shippedDate, outForDeliveryDate, deliveryDate) {
  const timelineItems = document.querySelectorAll('.timeline-item');
  const timelineTimes = document.querySelectorAll('.timeline-time');
  const today = dayjs();

  if (timelineTimes.length >= 5) {
    // Update timeline dates based on real order dates
    timelineTimes[0].textContent = `${outForDeliveryDate.format('MMMM D, h:mm A')}`; // Out for delivery
    timelineTimes[1].textContent = `${shippedDate.format('MMMM D, h:mm A')}`; // Local facility
    timelineTimes[2].textContent = `${shippedDate.subtract(1, 'day').format('MMMM D, h:mm A')}`; // In transit
    timelineTimes[3].textContent = `${orderDate.format('MMMM D, h:mm A')}`; // Order shipped
    timelineTimes[4].textContent = `${orderDate.format('MMMM D, h:mm A')}`; // Order confirmed
  }

  // Update timeline status based on current progress
  const daysUntilDelivery = deliveryDate.diff(today, 'day');
  timelineItems.forEach(item => item.classList.remove('current'));
  
  if (daysUntilDelivery <= 0) {
    timelineItems[0].classList.add('current'); // Delivered
  } else if (daysUntilDelivery <= 1) {
    timelineItems[0].classList.add('current'); // Out for delivery
  } else if (daysUntilDelivery <= 2) {
    timelineItems[1].classList.add('current'); // Local facility
  } else {
    timelineItems[4].classList.add('current'); // Order confirmed
  }
}

function updatePackageDetails(order, product, orderedProduct) {
  const deliveryDate = dayjs(orderedProduct.estimatedDeliveryTime);
  const today = dayjs();
  const daysUntilDelivery = deliveryDate.diff(today, 'day');

  // Update estimated delivery card
  const estimatedDeliveryContent = document.querySelector('.info-card:nth-child(4) .info-card-content');
  if (estimatedDeliveryContent) {
    let statusText = 'On time';
    let statusEmoji = '✅';
    
    if (daysUntilDelivery < 0) {
      statusText = 'Delivered';
      statusEmoji = '🎉';
    } else if (daysUntilDelivery > 3) {
      statusText = 'Slightly delayed';
      statusEmoji = '⏳';
    }

    estimatedDeliveryContent.innerHTML = `
      <strong>Date:</strong> ${deliveryDate.format('MMMM D, YYYY')}<br>
      <strong>Time:</strong> 9:00 AM - 6:00 PM<br>
      <strong>Status:</strong> ${statusText} ${statusEmoji}<br>
      <div class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <em>Real-time tracking active</em>
    `;
  }
}

// Add button functionality
document.addEventListener('DOMContentLoaded', function() {
  renderTrackingInfo();

  // Add event listeners to buttons
  const contactSupportBtn = document.querySelector('.action-button.primary');
  const viewOrderDetailsBtn = document.querySelector('.action-button.secondary:nth-child(2)');
  const downloadReceiptBtn = document.querySelector('.action-button.secondary:nth-child(3)');
  const refreshTrackingBtn = document.querySelector('.action-button.secondary:nth-child(4)');

  if (contactSupportBtn) {
    contactSupportBtn.addEventListener('click', () => {
      alert('Contacting customer support...');
    });
  }

  if (viewOrderDetailsBtn) {
    viewOrderDetailsBtn.addEventListener('click', () => {
      window.location.href = 'orders.html';
    });
  }

  if (downloadReceiptBtn) {
    downloadReceiptBtn.addEventListener('click', () => {
      alert('Downloading receipt...');
    });
  }

  if (refreshTrackingBtn) {
    refreshTrackingBtn.addEventListener('click', () => {
      location.reload();
    });
  }
});