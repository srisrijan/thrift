(async () => {
  await window.injectLayout();

  const buyerBtn = document.getElementById('chooseBuyer');
  const sellerBtn = document.getElementById('chooseSeller');

  if (buyerBtn) {
    buyerBtn.addEventListener('click', () => {
      window.location.href = '/register.html?role=buyer';
    });
  }

  if (sellerBtn) {
    sellerBtn.addEventListener('click', () => {
      window.location.href = '/register.html?role=seller';
    });
  }
})();
