// MixWood Interactive Script
function showToast(msg) {
  const toast = document.getElementById('woodToast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  const selWood = document.getElementById('selWoodType');
  const rngArea = document.getElementById('rngArea');
  const chkInstall = document.getElementById('chkInstall');
  const lblArea = document.getElementById('lblArea');
  const resCost = document.getElementById('resWoodCost');

  function calculateSmeta() {
    const pricePerM2 = parseInt(selWood.value);
    const area = parseInt(rngArea.value);
    const installRate = chkInstall.checked ? 18 : 0;

    lblArea.textContent = area + ' m²';

    const total = Math.round(area * (pricePerM2 + installRate));
    resCost.textContent = '$' + total.toLocaleString();
  }

  if (selWood && rngArea && chkInstall) {
    selWood.addEventListener('change', calculateSmeta);
    rngArea.addEventListener('input', calculateSmeta);
    chkInstall.addEventListener('change', calculateSmeta);
    calculateSmeta();
  }

  const btnOrder = document.getElementById('btnOrderWood');
  if (btnOrder) {
    btnOrder.addEventListener('click', () => {
      showToast('Buyurtmangiz qabul qilindi! Bepul o\'lchov ustasi siz bilan bog\'lanadi.');
    });
  }
});