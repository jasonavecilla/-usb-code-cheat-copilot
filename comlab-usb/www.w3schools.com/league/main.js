document.addEventListener("DOMContentLoaded", function () {
  const billingToggle = document.getElementById("billingToggle");
  const priceAmount = document.getElementById("priceAmount");

  billingToggle.checked = false;
  priceAmount.innerHTML =
    "$14.99" + '<span style="font-size: 14px;"> /monthly</span>';

  billingToggle.addEventListener("change", function () {
    if (this.checked) {
      priceAmount.innerHTML =
        "$120" + '<span style="font-size: 14px;"> /yearly</span>';
    } else {
      priceAmount.innerHTML =
        "$14.99" + '<span style="font-size: 14px;"> /monthly</span>';
    }
  });
});
