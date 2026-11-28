# HK COMPUTERS — Hostinger Shared Hosting संपूर्ण इंस्टॉलेशन गाइड (हिंदी में)

यह गाइड आपको **HK COMPUTERS** वेबसाइट, MySQL डेटाबेस और CMS एडमिन पैनल को **Hostinger Shared Hosting** पर सुरक्षित रूप से लाइव करने के सभी 14 चरण सरल हिंदी में बताती है।

---

## चरण 1: Hostinger Hosting सेटअप
1. अपने **Hostinger hPanel** (https://hpanel.hostinger.com) में लॉगिन करें।
2. **Websites** सेक्शन में जाकर अपना डोमेन `www.hkcomputers.in` चुनें और **Manage** पर क्लिक करें।
3. **Advanced → PHP Configuration** में जाएं और **PHP 8.1 या PHP 8.2** चुनकर Save करें।
4. सुनिश्चित करें कि `pdo_mysql`, `mbstring`, `fileinfo` और `gd` एक्सटेंशन चालू हैं।

## चरण 2: MySQL डेटाबेस बनाना (Database Creation)
1. hPanel के बाएँ मेनू में **Databases → Management** पर क्लिक करें।
2. **Create a New MySQL Database** सेक्शन में नया डेटाबेस नाम लिखें (उदाहरण: `hkcomputers`)।
3. Hostinger इसके आगे आपका अकाउंट प्रीफ़िक्स जोड़ देगा (जैसे `u123456789_hkcomputers`)—इस पूरे नाम को नोट कर लें।

## चरण 3: डेटाबेस यूज़र और पासवर्ड (Database User)
1. उसी फॉर्म में **MySQL Username** लिखें (जैसे `u123456789_hkadmin`)।
2. एक मजबूत पासवर्ड (कम से कम 14 अक्षर, बड़े-छोटे अक्षर, अंक और चिह्न) बनाएं और सुरक्षित स्थान पर नोट करें।
3. **Create** बटन दबाएं।

## चरण 4: phpMyAdmin खोलना
1. बनाए गए डेटाबेस के सामने **Enter phpMyAdmin** बटन पर क्लिक करें।
2. बाएँ पैनल में अपने नए डेटाबेस (`u123456789_hkcomputers`) पर क्लिक करके उसे चुनें।

## चरण 5: SQL फ़ाइल इम्पोर्ट करना (SQL Import)
1. phpMyAdmin के ऊपरी मेनू में **Import** टैब पर क्लिक करें।
2. **Choose File** दबाकर प्रोजेक्ट के फ़ोल्डर से `hostinger-php/database/schema.sql` फ़ाइल चुनें।
3. Character set में `utf8mb4` सुनिश्चित करें (हिंदी देवनागरी के लिए आवश्यक)।
4. नीचे **Import / Go** बटन पर क्लिक करें। सभी 18 टेबल्स सफलतापूर्वक बन जाएंगी।

## चरण 6: डेटाबेस कॉन्फ़िगरेशन (Configuration)
1. फ़ाइल `hostinger-php/config/database.php` खोलें।
2. निम्न मानों को अपने Hostinger डेटाबेस विवरण से बदलें:
   - `HK_DB_HOST`: `localhost`
   - `HK_DB_NAME`: आपका पूरा डेटाबेस नाम
   - `HK_DB_USER`: आपका डेटाबेस यूज़रनेम
   - `HK_DB_PASS`: आपका मजबूत डेटाबेस पासवर्ड
   - `HK_APP_URL`: `https://www.hkcomputers.in`
3. फ़ाइल सेव करें।

## चरण 7: फ़ाइल अपलोड (File Upload)
1. hPanel में **Files → File Manager** खोलें और `public_html/` फ़ोल्डर में जाएं।
2. यदि कोई पुरानी `default.php` फ़ाइल है तो उसे हटा दें।
3. `hostinger-php/` फ़ोल्डर की सभी फ़ाइलें (`.htaccess` सहित) `public_html/` में अपलोड करें।
4. `uploads/` फ़ोल्डर बनाएं और सुनिश्चित करें कि उसमें PHP स्क्रिप्ट निष्पादन बंद है।

## चरण 8: फ़ोल्डर अनुमतियाँ (Folder Permissions)
File Manager में राइट-क्लिक → **Permissions** से जांचें:
- सभी सामान्य फ़ोल्डर: `755`
- सभी PHP / HTML / CSS / JS फ़ाइलें: `644`
- `config/database.php`: `600` या `640`
- `uploads/` फ़ोल्डर: `755`

## चरण 9: SSL सर्टिफिकेट (HTTPS सुरक्षा)
1. hPanel में **Security → SSL** पर जाएं।
2. अपने डोमेन `www.hkcomputers.in` पर **Install SSL** क्लिक करें।
3. SSL सक्रिय होने के बाद **Force HTTPS** चालू करें (`.htaccess` में भी HTTPS रीडायरेक्ट पहले से जुड़ा है)।

## चरण 10: एडमिन अकाउंट सेटअप (Admin Setup)
1. सुरक्षा के लिए कोई सार्वजनिक एडमिन रजिस्ट्रेशन पेज नहीं है।
2. पहली बार `https://www.hkcomputers.in/admin` खोलें और **First-Run Admin Setup** से अपना यूज़रनेम व मजबूत पासवर्ड सेट करें (या phpMyAdmin में `password_hash()` से हैश किया पासवर्ड `admins` टेबल में डालें)।
3. सेटअप पूरा होते ही रजिस्ट्रेशन स्थायी रूप से लॉक हो जाता है।

## चरण 11: एडमिन लॉगिन और ब्रांडिंग अपलोड
1. `https://www.hkcomputers.in/admin` पर लॉगिन करें।
2. **Media Library** में जाकर अपना आधिकारिक **HK COMPUTERS लोगो** (`Logo` कैटेगरी में) अपलोड करें और **Use as Official Site Logo** पर क्लिक करें।
3. **Founder** और **Settings** सेक्शन में जाकर संस्थापक की फोटो, परिचय और सोशल मीडिया लिंक अपडेट करें।

## चरण 12: संपूर्ण लाइव टेस्टिंग चेकलिस्ट
- होमपेज, सभी 15 सर्विस पेज, ब्लॉग, पोर्टफोलियो, FAQ और 404 पेज खोलकर जांचें।
- हेडर से **English ↔ हिंदी** भाषा स्विच टेस्ट करें।
- **Contact** और **Request a Quote** फॉर्म भरकर जांचें कि यूनिक `HKC-...` इंक्वायरी आईडी बन रही है और एडमिन CRM में दिख रही है।
- मोबाइल फोन पर हैमबर्गर मेनू, क्लिक-टू-कॉल (`+91 7400740765`) और WhatsApp बटन टेस्ट करें।
- `https://www.hkcomputers.in/sitemap.xml` और `/robots.txt` खुलने की पुष्टि करें।

## चरण 13: नियमित बैकअप निर्देश (Backup)
1. **CMS JSON बैकअप**: Admin Panel → **Security → Download Full CMS Backup (JSON)** से हर सप्ताह बैकअप डाउनलोड करें।
2. **MySQL बैकअप**: phpMyAdmin → **Export → Quick (SQL)** से डेटाबेस बैकअप लें।
3. **Hostinger Weekly Backups**: hPanel → **Files → Backups** में ऑटोमेटिक बैकअप चालू रखें।

## चरण 14: सामान्य समस्याएं और समाधान (Troubleshooting)
- **500 Internal Server Error**: जांचें कि `.htaccess` सही है और PHP वर्ज़न 8.1+ चुना गया है।
- **Database Connection Failed**: `config/database.php` में डेटाबेस नाम, यूज़रनेम और पासवर्ड दोबारा मिलाएं (`localhost` रखें)।
- **हिंदी टेक्स्ट `???` दिखना**: जांचें कि डेटाबेस और टेबल्स का collation `utf8mb4_unicode_ci` है और PDO DSN में `charset=utf8mb4` लिखा है।
- **इमेज अपलोड नहीं हो रही**: `uploads/` फ़ोल्डर की अनुमति `755` जांचें और फ़ाइल साइज़ 5 MB से कम रखें (केवल JPG/PNG/WebP/GIF)।

---
**सहायता संपर्क**: HK COMPUTERS — Runija, Badnagar, Ujjain, MP | +91 7400740765 | www.hkcomputers.in
