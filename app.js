const countryCodes = {
  '880': 'বাংলাদেশ (+880)',
  '91': 'ভারত (+91)',
  '1': 'যুক্তরাষ্ট্র / কানাডা (+1)',
  '44': 'যুক্তরাজ্য (+44)',
  '966': 'সৌদি আরব (+966)',
  '971': 'সংযুক্ত আরব আমিরাত (+971)',
  '60': 'মালয়েশিয়া (+60)',
  '65': 'সিঙ্গাপুর (+65)',
  '974': 'কাতার (+974)',
  '965': 'কুয়েত (+965)',
  '968': 'ওমান (+968)',
  '973': 'বাহরাইন (+973)'
};

function getBdOperator(localNumber) {
  const prefix = localNumber.substring(0, 3);
  const operators = {
    '013': 'Grameenphone (গ্রামীণফোন)',
    '014': 'Banglalink (বাংলালিংক)',
    '015': 'Teletalk (টেলিটক)',
    '016': 'Airtel (এয়ারটেল)',
    '017': 'Grameenphone (গ্রামীণফোন)',
    '018': 'Robi (রবি)',
    '019': 'Banglalink (বাংলালিংক)'
  };
  return operators[prefix] || 'অজানা অপারেটর';
}

document.getElementById('lookup').addEventListener('click', () => {
  const rawPhone = document.getElementById('phone').value.trim();
  const resultBox = document.getElementById('phoneResult');

  if (!rawPhone) {
    resultBox.style.display = 'block';
    resultBox.innerHTML = '<span class="invalid">দয়া করে একটি ফোন নম্বর লিখুন।</span>';
    return;
  }

  const digits = rawPhone.replace(/\D/g, '');
  let country = 'দেশ কোড শনাক্ত করা যায়নি';
  let operator = 'প্রযোজ্য নয়';
  let formattedNumber = rawPhone;
  let statusText = '<span class="valid">সঠিক ফরম্যাট</span>';

  if ((digits.startsWith('01') && digits.length === 11) || (digits.startsWith('8801') && digits.length === 13)) {
    const local = digits.startsWith('880') ? '0' + digits.slice(3) : digits;
    country = 'বাংলাদেশ (+880)';
    operator = getBdOperator(local);
    formattedNumber = '+880 ' + local.slice(1);
    if (operator === 'অজানা অপারেটর') {
      statusText = '<span class="invalid">ভুল অপারেটর কোড</span>';
    }
  } else if (digits.startsWith('880') || digits.startsWith('01')) {
    country = 'বাংলাদেশ (+880)';
    statusText = '<span class="invalid">ভুল নম্বর (১১ ডিজিট হতে হবে)</span>';
  } else {
    let matched = false;
    for (const code of Object.keys(countryCodes).sort((a, b) => b.length - a.length)) {
      if (digits.startsWith(code) && digits.length >= 8 && digits.length <= 15) {
        country = countryCodes[code];
        formattedNumber = '+' + digits;
        matched = true;
        break;
      }
    }
    if (!matched) {
      statusText = '<span class="invalid">অসম্পূর্ণ বা অজানা নম্বর ফরম্যাট</span>';
    }
  }

  resultBox.style.display = 'block';
  resultBox.innerHTML = `
    <strong>নম্বর:</strong> ${formattedNumber}<br>
    <strong>দেশ:</strong> ${country}<br>
    <strong>অপারেটর:</strong> ${operator}<br>
    <strong>স্ট্যাটাস:</strong> ${statusText}
  `;
});

document.getElementById('getLocation').addEventListener('click', () => {
  const locBox = document.getElementById('locationResult');
  locBox.style.display = 'block';

  if (!navigator.geolocation) {
    locBox.innerHTML = '<span class="invalid">আপনার ব্রাউজার লোকেশন সাপোর্ট করে না।</span>';
    return;
  }

  locBox.innerHTML = 'লোকেশন খোঁজা হচ্ছে...';

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude.toFixed(6);
      const lng = position.coords.longitude.toFixed(6);
      const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
      locBox.innerHTML = `
        <strong>আপনার বর্তমান লোকেশন:</strong><br>
        Latitude: ${lat}<br>
        Longitude: ${lng}<br>
        <a class="map-link" href="${mapUrl}" target="_blank" rel="noopener">Google Maps-এ দেখুন</a>
      `;
    },
    (error) => {
      locBox.innerHTML = '<span class="invalid">Location permission required (লোকেশন পারমিশন দিন)</span>';
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
  }
