/* app.js - Socratic AI Tutor & Parents Dashboard Mockup with Final Premium Features */

document.addEventListener("DOMContentLoaded", () => {
  // --- 1. WEB AUDIO API SYNTHESIZER FOR GAME SOUND EFFECTS ---
  class SoundSynth {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
    }

    playCorrect() {
      if (this.muted) return;
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      const now = this.ctx.currentTime;
      
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.35);
      
      osc.start(now);
      osc.stop(now + 0.35);
    }

    playWrong() {
      if (this.muted) return;
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'triangle';
      const now = this.ctx.currentTime;
      
      osc.frequency.setValueAtTime(220.00, now); // A3
      osc.frequency.linearRampToValueAtTime(165.00, now + 0.22); // E3
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.22);
      
      osc.start(now);
      osc.stop(now + 0.22);
    }

    playSuccess() {
      if (this.muted) return;
      this.init();
      const now = this.ctx.currentTime;
      
      const playTone = (freq, start, duration) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.linearRampToValueAtTime(0.001, start + duration);
        
        osc.start(start);
        osc.stop(start + duration);
      };
      
      playTone(523.25, now, 0.15); // C5
      playTone(659.25, now + 0.12, 0.15); // E5
      playTone(783.99, now + 0.24, 0.15); // G5
      playTone(1046.50, now + 0.36, 0.45); // C6
    }
  }

  const synth = new SoundSynth();

  // --- 2. BILINGUAL SPEECH SYNTHESIS & LOCALIZATION ENGINE ---
  let chatLanguageMode = "bilingual"; // "bilingual", "uz", or "en"

  const translationDictionary = {
    // Header & UI Elements
    "🐰": "🐰",
    "Tolibbek (Quyoncha)": "Tolibbek (Bunny)",
    "Mehribon Virtual Ustoz": "Kind Virtual Tutor",
    "Fikrlash sizga yordam berdi!": "Thinking helped you!",
    "Sinf O'quvchilari Reytingi": "Class Student Leaderboard",
    "Mavzu": "Topic",
    "O'zlashtirish": "Progress",
    "Holat": "Status",
    "Faol": "Active",
    "Ko'mak zarur": "Needs Help",
    "Barqaror": "Stable",
    "Kritik": "Critical",
    
    // Task 1: Ahmad's Apples
    "Salom! Men Tolibbekman. Keling, birgalikda bu masalani yechamiz:\n\n**Ahmadning 12 ta olmasi bor edi. U 4 tasini ukasiga berdi. Unda nechta olma qoldi?**\n\nMasalani yechishni nimadan boshlaymiz?": "Hello! I am Tolibbek. Let's solve this problem together:\n\n**Ahmad had 12 apples. He gave 4 of them to his younger brother. How many apples does he have left?**\n\nWhere do we start solving the problem?",
    "Ahmadning jami olmalarini aniqlashdan": "By finding the total number of Ahmad's apples",
    "Barakalla! Masala shartini tahlil qilish juda muhim.": "Well done! Analyzing the problem conditions is very important.",
    "Shunchaki 12 ga 4 ni qo'shib yuboraman": "I will just add 4 to 12",
    "Shoshilmaylik. Yechishdan oldin fikrlab olaylik.": "Let's take it slow. Let's think before we solve.",
    "Menga tayyor javobni ayta qoling": "Just tell me the final answer",
    "Tayyor javobni ko'chirsak, miyamiz dangasa bo'lib qoladi-ku! Keling, birga yechamiz.": "If we just copy the answer, our brain gets lazy! Let's solve it together.",
    "Ahmad olmalarini ukasiga bersa, uning olmalari ko'payadimi yoki kamayadimi? 🍎": "If Ahmad gives his apples to his younger brother, will his apples increase or decrease? 🍎",
    "Albatta kamayadi": "Of course, they will decrease",
    "Juda to'g'ri! Berib yuborgach kamayadi.": "Exactly! After giving them away, they decrease.",
    "Ko'payadi": "They will increase",
    "Tasavvur qil: senda 12 ta olma bor, 4 tasini berib yubording. Sendagi olmalar ko'payadimi?": "Imagine: you have 12 apples, and you give 4 away. Do yours increase?",
    "Xafa bo'lish yo'q, men senga yo'l ko'rsataman. Qara, Ahmad olmalarini ukasiga berdi. Demak uning olmalari kamaydi, to'g'rimi?": "No worries, I will guide you. Look, Ahmad gave his apples to his brother. That means his apples decreased, right?",
    "Ha, kamaydi": "Yes, they decreased",
    "Ajoyib!": "Great!",
    "Yo'q, o'zgarmadi": "No, they did not change",
    "Qanday qilib o'zgarmaydi? Olmalar berib yuborildi-ku!": "How could they not change? The apples were given away!",
    "Keling, tasavvur qilamiz: Oldingda 12 ta olma turibdi. 4 tasini ukangga olib berding. Olmalaring kamayadimi yoki ko'payadi?": "Let's imagine: 12 apples are in front of you. You give 4 of them to your brother. Do your apples decrease or increase?",
    "Kamayadi": "Decrease",
    "To'ppa-to'g'ri! Kamayadi.": "Exactly! They decrease.",
    "Juda yaxshi! Demak, Ahmadning boshida 12 ta olmasi bor edi. U 4 tasini ukasiga berdi. Berib yuborgandan keyin olmalari soni kamaydimi yoki ko'paydimi?": "Very good! So, Ahmad had 12 apples at first. He gave 4 of them to his younger brother. After giving them away, did his apples decrease or increase?",
    "Ofarin! Aynan shunday.": "Excellent! Exactly so.",
    "Qayta o'ylab ko'r, berib yuborsa olmalar kamayadimi?": "Think again, does giving away apples make them decrease?",
    "Juda to'g'ri! Ahmadning olmalari kamaydi. Sonlar kamaysa, biz qaysi matematik amaldan foydalanamiz? Qo'shish (+)mi yoki ayirish (-)mi? ➖": "Exactly! Ahmad's apples decreased. When numbers decrease, which math operation do we use? Addition (+) or subtraction (-)? ➖",
    "Ayirish amalidan (-)": "Subtraction (-)",
    "Katta yutuq! Ayirish amali sonlarni kichraytiradi.": "Great progress! Subtraction makes numbers smaller.",
    "Qo'shish amalidan (+)": "Addition (+)",
    "O'ylab ko'raylik. Qo'shsak, sonlar kattalashadi-ku?": "Let's think. If we add, the number gets bigger, right?",
    "Agar qo'shsak, olmalar soni 12 tadan ko'payib ketadi. Ammo Ahmad olmalarini berib yubordi. Demak qaysi amal bo'ladi?": "If we add, the number of apples will become more than 12. But Ahmad gave his apples away. So which operation will it be?",
    "To'g'ri topding!": "You got it right!",
    "Ajoyib! Demak, ayirish amali. Buni ifoda ko'rinishida qanday yozamiz? Boshlang'ich olmalar sonidan ukasiga berganini ayiramiz, to'g'rimi? Qani yozib ko'r-chi:": "Wonderful! So, subtraction. How do we write this as an expression? We subtract the apples given to the brother from the initial number, right? Try writing it:",
    "12 - 4": "12 - 4",
    "Daho! Matematik ifodamiz tayyor: 12 - 4.": "Genius! Our mathematical expression is ready: 12 - 4.",
    "4 - 12": "4 - 12",
    "Kichik sondan katta sonni hozircha ayira olmaymiz. Boshida 12 ta olma bor edi.": "We cannot subtract a larger number from a smaller one for now. There were 12 apples at first.",
    "Boshida olmalar ko'p edi (12 ta). Ukasiga esa kamroq (4 ta) berdi. Shuning uchun ko'pidan kamini ayiramiz:": "At first, there were more apples (12). He gave fewer (4) to his brother. So we subtract the smaller number from the larger one:",
    "To'g'ri!": "Correct!",
    "Barakalla! Endi oxirgi qadam: **12 dan 4 ni ayirsak nechchi qoladi?** Barmoqlaringizda yoki hayolan hisoblang! 🧮": "Well done! Now the final step: **What is 12 minus 4?** Count on your fingers or in your head! 🧮",
    "8 ta olma": "8 apples",
    "Ura! To'g'ri yechdingiz! Fikrlash sizga yordam berdi!": "Hooray! You solved it correctly! Thinking helped you!",
    "6 ta olma": "6 apples",
    "Deyarli yaqin, lekin biroz adashting.": "Almost close, but you got slightly confused.",
    "10 ta olma": "10 apples",
    "Biroz ko'proq aytib yubording, qaytadan hisobla.": "You said a bit too much, recalculate.",
    "Keling, 12 dan 4 ta orqaga sanaymiz: 11, 10, 9... Qani keyingi sonni siz ayting-chi?": "Let's count back 4 steps from 12: 11, 10, 9... Can you say the next number?",
    "8 ta olma qoladi": "8 apples left",
    "Juda to'g'ri! Ofarin!": "Exactly! Well done!",
    "🎉 **MASALA YECHILDI!** 🎉\n\nSiz mustaqil fikrlab masalani yechdingiz! Ahmadda **8 ta olma** qoldi.\n\nSokratik AI senga o'rganishda davom etishni maslahat beradi. Chap tarafdagi paneldan keyingi masalalarni tanlab sinab ko'rishingiz mumkin!": "🎉 **PROBLEM SOLVED!** 🎉\n\nYou solved the problem by thinking independently! Ahmad has **8 apples** left.\n\nSocratic AI advises you to continue learning. You can select other problems from the left panel to test yourself!",

    // Task 4: 2nd Grade Class word problem
    "Salom! Keling, ushbu qiziqarli 2-sinf masalasini birgalikda yechamiz:\n\n**Sinfda 15 ta o'g'il bola va ulardan 4 ta kam qiz bola bor. Sinfda jami nechta o'quvchi bor?**\n\nMasalani yechishni nimadan boshlaymiz?": "Hello! Let's solve this interesting 2nd-grade problem together:\n\n**There are 15 boys in a class, and 4 fewer girls. How many students are there in total?**\n\nWhere do we start solving the problem?",
    "Qiz bolalar sonini aniqlashdan": "By finding the number of girls",
    "Juda to'g'ri! Avval qiz bolalar sonini bilib olishimiz kerak.": "Exactly! First, we need to know the number of girls.",
    "15 ga 4 ni qo'shib yuboraman": "I will just add 4 to 15",
    "Shoshilmaylik. Masala shartida qiz bolalar o'g'il bolalardan kamroq deyilgan.": "Let's take it slow. The problem states that there are fewer girls than boys.",
    "Jami bolalarni o'g'il bolalar soniga tenglashtiramiz": "We balance the total students with the number of boys",
    "Keling, avval shartni tushunib olaylik. Qizlar o'g'illardan 4 ta kam.": "Let's first understand the conditions. Girls are 4 fewer than boys.",
    "Masala shartida qiz bolalar o'g'il bolalardan **4 ta kam** deyilgan. O'g'il bolalar 15 ta bo'lsa, qiz bolalar sonini qaysi amal bilan topamiz?": "The problem states that there are **4 fewer girls** than boys. If there are 15 boys, which operation do we use to find the number of girls?",
    "Ayirish amali (15 - 4)": "Subtraction operation (15 - 4)",
    "To'ppa-to'g'ri! Ayirish amali orqali kamligini topamiz.": "Exactly! We find the smaller amount through subtraction.",
    "Qo'shish amali (15 + 4)": "Addition operation (15 + 4)",
    "Qo'shsak qizlar soni ko'payib ketadi-ku. Ular o'g'il bolalardan kam deyilgan.": "If we add, the number of girls would become more. They are stated to be fewer than boys.",
    "Qizlar soni o'g'il bolalarniki bilan teng emas, ular 4 taga kamroq. Avval qiz bolalar sonini topib olamizmi?": "The number of girls is not equal to the boys, they are 4 fewer. Shall we find the number of girls first?",
    "Ha, avval qizlar sonini topamiz": "Yes, let's find the number of girls first",
    "Ajoyib boshlanish!": "Excellent start!",
    "Tasavvur qiling: sinfda 15 ta o'g'il bola bor. Qizlar esa ulardan 4 ta kam. Demak qizlar 15 tadan kamroq bo'lishi kerak. Qizlar sonini topish uchun ayiramizmi yoki qo'shamizmi?": "Imagine: there are 15 boys in the class. The girls are 4 fewer. So the girls must be fewer than 15. Do we subtract or add to find the number of girls?",
    "Ayiramiz (15 - 4)": "Subtract (15 - 4)",
    "Barakalla! To'g'ri.": "Well done! Correct.",
    "Juda yaxshi! Qizlar o'g'il bolalardan (15 ta) 4 ta kam bo'lsa, qizlar sonini topish uchun **15 dan 4 ni ayiramiz**. Qani hisoblang-chi, nechta qiz bola bor?": "Very good! If girls are 4 fewer than boys (15), we **subtract 4 from 15** to find the number of girls. Calculate, how many girls are there?",
    "11 ta qiz bola": "11 girls",
    "Ofarin! Sinfda 11 ta qiz bola bor ekan.": "Well done! There are 11 girls in the class.",
    "12 ta qiz bola": "12 girls",
    "Biroz adashdingiz. 15 dan 4 ni qaytadan ayirib ko'ring.": "You made a small mistake. Try subtracting 4 from 15 again.",
    "Keling, 15 dan 4 son orqaga sanaymiz: 14, 13, 12... Keyingi son qaysi?": "Let's count back 4 steps from 15: 14, 13, 12... What is the next number?",
    "Zo'r! Endi bizda barcha ma'lumotlar bor:\n• O'g'il bolalar: **15 ta**\n• Qiz bolalar: **11 ta**\n\nSinfdagi **jami** o'quvchilar sonini qanday topamiz?": "Great! Now we have all the information:\n• Boys: **15**\n• Girls: **11**\n\nHow do we find the **total** number of students in the class?",
    "O'g'illar va qizlar sonini qo'shamiz (15 + 11)": "We add the boys and girls (15 + 11)",
    "Juda to'g'ri! Jami sonni topish uchun ularni qo'shish kerak.": "Exactly! To find the total number, we must add them.",
    "Ularni bir-biridan ayiramiz (15 - 11)": "We subtract them from each other (15 - 11)",
    "Ayirsak, ularning farqi kelib chiqadi. Bizga esa jami soni kerak.": "If we subtract, we get the difference. But we need the total count.",
    "Jami o'quvchilarni topish uchun sinfgagi o'g'il bolalar va qiz bolalar sonini birlashtirishimiz, ya'ni qo'shishimiz kerak, to'g'rimi?": "To find the total students, we need to combine the boys and girls, which means adding them, right?",
    "Ha, qo'shamiz (15 + 11)": "Yes, we add (15 + 11)",
    "Aynan shunday!": "Exactly so!",
    "Matematik ifodamiz tayyor: **15 + 11**. Endi oxirgi qadam: sinfda jami nechta o'quvchi borligini hisoblang! 🏫": "Our mathematical expression is ready: **15 + 11**. Now the final step: calculate the total students in the class! 🏫",
    "26 ta o'quvchi": "26 students",
    "Ura! To'g'ri topdingiz! Masalani juda chiroyli yechdingiz!": "Hooray! You calculated correctly! You solved the problem beautifully!",
    "25 ta o'quvchi": "25 students",
    "Deyarli yaqin keldingiz, lekin birliklar xonasini qayta qo'shing (5 + 1).": "Almost close, but add the ones place again (5 + 1).",
    "Qayta hisoblaymiz: 15 ga 10 ni qo'shsak 25 bo'ladi. Yana 1 ni qo'shsak-chi?": "Let's recalculate: adding 10 to 15 gives 25. What if we add 1 more?",
    "26 ta o'quvchi bo'ladi": "It will be 26 students",
    "To'ppa-to'g'ri!": "Exactly right!",
    "🎉 **MASALA YECHILDI!** 🎉\n\nSiz mustaqil fikrlab masalani yechdingiz! Sinfda jami **26 ta o'quvchi** bor (15 o'g'il va 11 qiz).\n\nSiz ajoyib o'quvchisiz! Chap tarafdagi paneldan boshqa masalalarni tanlab davom etishingiz mumkin!": "🎉 **PROBLEM SOLVED!** 🎉\n\nYou solved the problem by thinking independently! There are **26 students** in total (15 boys and 11 girls).\n\nYou are an amazing student! You can select other problems from the left panel to continue!",

    // Task 2: Ball sharlari
    "Mantiqiy masalalarni yaxshi ko'rasizmi? Keling, buni yechamiz:\n\n**Qutida jami 15 ta oq va ko'k sharlar bor. Oq sharlar ko'k sharlardan 3 ta ko'p. Qutida nechta oq shar bor?**\n\nQanday yo'l tutamiz?": "Do you like logic puzzles? Let's solve this one:\n\n**There are 15 white and blue balls in a box. There are 3 more white balls than blue ones. How many white balls are in the box?**\n\nHow shall we proceed?",
    "Boshida 3 ta ortiqcha oq sharni olib turamiz": "We temporarily remove the 3 extra white balls",
    "Ajoyib strategiya! Tenglashtirish usulidan foydalanamiz.": "Excellent strategy! We will use the equalization method.",
    "15 ni teng ikkiga bo'lib qo'yamiz": "We just split 15 in half",
    "Lekin 15 ni teng ikkiga bo'lganda butun son chiqmaydi-ku.": "But dividing 15 in half doesn't give a whole number.",
    "Taxminan 10 ta deb belgilayman": "I guess around 10",
    "Taxmin qilish emas, aniq hisoblashni o'rganamiz!": "We learn to calculate precisely, not just guess!",
    "15 - toq son. Uni bo'lsa 7.5 tadan tushadi. Sharlarni esa yarimta qilib bo'lmaydi. Keling, 3 ta ortiqcha sharni vaqtincha chetga olib turamiz. Shunda nechta shar qoladi? ⚪🔵": "15 is an odd number. Dividing it gives 7.5. And we can't have half a ball. Let's temporarily put the 3 extra balls aside. How many balls are left? ⚪🔵",
    "15 - 3 = 12 ta shar qoladi": "15 - 3 = 12 balls are left",
    "Keling, mantiqiy yondashamiz. Oq sharlar ko'kdan ko'proq. 3 tasini vaqtincha olib qo'ysak, sharlar soni tenglashadi. 15 tadan 3 tasini olib qo'ysak, nechta qoladi?": "Let's approach logically. There are more white balls than blue. If we temporarily remove 3, the counts will equalize. If we remove 3 from 15, how many are left?",
    "12 ta": "12",
    "To'g'ri!": "Correct!",
    "To'ppa-to'g'ri! Agar boyagi 3 ta ortiqcha oq sharni olib tursak, qutida oq va ko'k sharlar soni teng bo'lib qoladi. Qutida nechta shar qoladi?": "Exactly! If we temporarily remove those 3 extra white balls, the numbers of white and blue balls will be equal. How many balls are left?",
    "12 ta shar (15 - 3)": "12 balls (15 - 3)",
    "Endi 12 ta shar qoldi va ularning oq hamda ko'k soni mutlaqo teng. Demak, 12 ni oq va ko'k o'rtasida teng bo'lish uchun uni nechaga bo'lamiz? ⚖️": "Now 12 balls are left, and the number of white and blue is completely equal. So to divide 12 equally between white and blue, what do we divide by? ⚖️",
    "2 ga bo'lamiz": "Divide by 2",
    "Zo'r! Ikki xil rang borligi uchun 2 ga bo'lamiz.": "Great! We divide by 2 because there are two colors.",
    "3 ga bo'lamiz": "Divide by 3",
    "Ranglarimiz faqat oq va ko'k, ya'ni 2 xil. Nega 3 ga bo'lamiz?": "Our colors are only white and blue, which is 2. Why divide by 3?",
    "Bizda faqat ikki xil rangdagi sharlar bor (oq va ko'k). Ularni teng bo'lish uchun 12 ni 2 ga bo'lamiz, to'g'rimi?": "We only have two colors of balls (white and blue). To equalize them, we divide 12 by 2, right?",
    "Ha, 2 ga bo'lamiz": "Yes, divide by 2",
    "Ofarin! 12 ni 2 ga bo'lsak, nechtadan to'g'ri keladi? Bu har bir rangdagi sharlarning teng miqdori bo'ladi.": "Well done! If we divide 12 by 2, how many do we get? This is the equal amount for each color.",
    "6 tadan (12 / 2)": "6 each (12 / 2)",
    "Juda to'g'ri! Demak ko'k sharlar 6 ta, oq sharlar ham hozircha 6 ta.": "Exactly! So there are 6 blue balls, and 6 white balls for now.",
    "5 tadan": "5 each",
    "Hisoblashda biroz adashting. 6 * 2 nechchi bo'lardi?": "You made a small calculation error. What is 6 * 2?",
    "Qayta hisoblab ko'r: 12 ni 2 ta teng qismga ajratsak nechchidan bo'ladi?": "Recalculate: if we divide 12 into 2 equal parts, how many do we get?",
    "6 tadan": "6 each",
    "Ajoyib! Demak, ko'k sharlar 6 ta ekan. Oq sharlar esa ko'k sharlardan **3 ta ko'p** edi. Boya biz 3 ta oq sharni olib qo'ygan edik, endi ularni qaytaramiz. Oq sharlar jami nechta bo'ladi?": "Wonderful! So there are 6 blue balls. The white balls were **3 more** than the blue ones. We took 3 white balls away earlier, now we return them. How many white balls are there in total?",
    "6 + 3 = 9 ta oq shar (To'g'ri!)": "6 + 3 = 9 white balls (Correct!)",
    "Super! Siz haqiqiy detektivsiz! Javob: 9 ta oq shar!": "Superb! You are a real detective! Answer: 9 white balls!",
    "6 ta oq shar": "6 white balls",
    "3 ta ortiqcha sharni qo'shishni unutdingiz-ku.": "You forgot to add back the 3 extra balls.",
    "Boya olib qo'ygan 3 ta oq sharni 6 taga qo'shib qo'yishimiz kerak. Shunda necha bo'ladi?": "We need to add the 3 white balls we removed earlier to the 6. What do we get?",
    "9 ta oq shar bo'ladi": "It will be 9 white balls",
    "🎉 **MASALA YECHILDI!** 🎉\n\nJuda chiroyli mantiqiy yechim! Javob: Qutida **9 ta oq** va **6 ta ko'k shar** bor. Jami: 9 + 6 = 15 ta shar. Oq sharlar ko'kdan 3 ta ko'p!\n\nSiz bilan faxrlanaman! Keyingi masalaga o'tamizmi?": "🎉 **PROBLEM SOLVED!** 🎉\n\nBeautiful logical solution! Answer: There are **9 white** and **6 blue balls** in the box. Total: 9 + 6 = 15 balls. White balls are 3 more than blue!\n\nI'm proud of you! Shall we move to the next problem?",

    // Task 3: Geometry
    "Keling geometriya dunyosiga kiramiz! 📐\n\n**To'g'ri to'rtburchakning bo'yi 8 sm, eni esa bo'yidan 2 sm qisqa. Uning yuzini (S) toping.**\n\nBirinchi qadamda nimani aniqlaymiz?": "Let's enter the world of geometry! 📐\n\n**The length of a rectangle is 8 cm, and its width is 2 cm shorter than the length. Find its area (S).**\n\nWhat do we determine in the first step?",
    "To'rtburchakning enini aniqlaymiz": "We determine the width of the rectangle",
    "To'g'ri! Enini bilmasdan yuzani topib bo'lmaydi.": "Correct! We can't find the area without knowing the width.",
    "Shunchaki 8 ni 2 ga ko'paytiramiz": "We just multiply 8 by 2",
    "Shoshilmang. 2 sm eni emas, u bo'yidan 2 sm qisqa.": "Take your time. 2 cm is not the width; it is 2 cm shorter than the length.",
    "Masala shartiga qarang: eni 2 sm emas, bo'yidan (8 sm) 2 sm qisqaroq. Avval enini topamiz. Qisqa bo'lsa qaysi amal bo'ladi?": "Look at the conditions: the width is not 2 cm, it is 2 cm shorter than the length (8 cm). First, let's find the width. Which operation do we use?",
    "Ayirish amali: eni = 8 - 2": "Subtraction: width = 8 - 2",
    "Ajoyib! To'rtburchakning eni bo'yidan 2 sm qisqa. Demak, uning eni necha santimetrga teng bo'ladi?": "Wonderful! The rectangle's width is 2 cm shorter than its length. So, how many centimeters is its width?",
    "6 sm (8 - 2)": "6 cm (8 - 2)",
    "Barakalla! Eni 6 sm.": "Well done! The width is 6 cm.",
    "10 sm (8 + 2)": "10 cm (8 + 2)",
    "Qisqa deyilyapti, qo'shish emas, ayirish kerak bo'ladi-ku?": "It says shorter, so we need to subtract, not add, right?",
    "Eni bo'yidan 'qisqa' deb aytilgan. Shuning uchun 8 dan 2 ni ayiramiz. Eni nechchi chiqadi?": "The width is stated to be 'shorter' than the length. So we subtract 2 from 8. What is the width?",
    "6 sm bo'ladi": "It will be 6 cm",
    "Demak, bo'yi **8 sm**, eni esa **6 sm**. Endi to'g'ri to'rtburchakning yuzini (S) topish formulasini yodga olamiz. Formula qanday edi? 🔲": "So, length is **8 cm** and width is **6 cm**. Now let's recall the formula to find the area (S) of a rectangle. What was the formula? 🔲",
    "S = a * b (Bo'yini eniga ko'paytiramiz)": "S = a * b (Multiply length by width)",
    "P = 2 * (a + b) (Perimetr formulasi)": "P = 2 * (a + b) (Perimeter formula)",
    "Bu formula perimetr (atrofi uzunligi) uchun. Bizga esa yuza (S) kerak.": "This formula is for perimeter. We need the area (S).",
    "Yodda tuting: Yuz shaklning ichki qismi o'lchovidir. Uni topish uchun bo'yi (a) eniga (b) ko'paytiriladi: S = a * b. Qaysi amalni bajaramiz?": "Remember: Area is the measure of the inside of the shape. To find it, length (a) is multiplied by width (b): S = a * b. Which operation do we perform?",
    "Ko'paytirish (S = a * b)": "Multiplication (S = a * b)",
    "Juda yaxshi. Demak bo'yi 8 sm ni eni 6 sm ga ko'paytiramiz. Qani, hisoblab ko'ring-chi, necha chiqadi? ✖️": "Very good. So we multiply length 8 cm by width 6 cm. Calculate, what do you get? ✖️",
    "48 kv.sm (8 * 6)": "48 sq.cm (8 * 6)",
    "14 kv.sm (8 + 6)": "14 sq.cm (8 + 6)",
    "Siz sonlarni qo'shib yuborardingiz. Biz ko'paytirishimiz kerak.": "You added the numbers. We need to multiply them.",
    "Keling, ko'paytirish jadvalini yodga olamiz: 8 karra 6 nechchi bo'lardi? Yoki 6 karra 8?": "Let's recall the multiplication table: what is 8 times 6? Or 6 times 8?",
    "48 kv.sm bo'ladi": "It will be 48 sq.cm",
    "🎉 **MASALA YECHILDI!** 🎉\n\nJuda to'g'ri yechim! To'rtburchakning yuzi **48 kv.sm** ga teng (S = 8 * 6 = 48). Siz ajoyib matematik qobiliyatga egasiz!\n\nTolibbek AI virtual repetitori senga yana yutuqlarni tilaydi!": "🎉 **PROBLEM SOLVED!** 🎉\n\nExactly correct solution! The area of the rectangle is **48 sq.cm** (S = 8 * 6 = 48). You have excellent math skills!\n\nSocratic AI virtual tutor wishes you more achievements!",

    // Book Mathematics 2: Bus problem
    "Salom! Men Tolibbekman. Matematika 2-sinf darsligidan 12-mashqni birgalikda yechamiz:\n\n**Avtobusda 18 nafar yo'lovchi bor edi. Bekatda ulardan 6 tasi tushdi va 4 tasi mindi. Avtobusda nechta yo'lovchi qoldi?**\n\nBirinchi bo'lib qaysi amalni bajaramiz?": "Hello! I am Tolibbek. Let's solve exercise 12 from the 2nd-grade textbook together:\n\n**There were 18 passengers on a bus. At the bus stop, 6 of them got off and 4 got on. How many passengers are left on the bus?**\n\nWhich operation do we perform first?",
    "Yo'lovchilar avtobusdan tushganda ularning soni kamayadi, to'g'rimi? Demak, avval tushganlarni nima qilamiz?": "When passengers get off the bus, their count decreases, right? So what do we do with them first?",
    "Barakalla! 18 dan 6 ni ayirsak nechchi qoladi? Bu bekatdan keyingi qolgan yo'lovchilar soni.": "Well done! What is 18 minus 6? This is the passenger count after the stop.",
    "Juda yaxshi! Demak 12 ta yo'lovchi qoldi.": "Very good! So 12 passengers are left.",
    "Biroz shoshildingiz. 18 dan 6 ni qayta ayirib ko'ring.": "You rushed a bit. Try subtracting 6 from 18 again.",
    "O'ylab ko'ring: 8 dan 6 ni ayirsak 2 qoladi, demak 18 dan 6 ni ayirsak...": "Think: if we subtract 6 from 8 it leaves 2, so subtracting 6 from 18 leaves...",
    "Zo'r! Keyin avtobusga yana **4 nafar** yo'lovchi mindi. Endi yo'lovchilar ko'paydimi yoki kamaydi? Jami yo'lovchilarni qanday topamiz?": "Great! Then **4 more** passengers got on the bus. Now did the passengers increase or decrease? How do we find the total passengers?",
    "Ajoyib! Minishgandan keyin ko'payadi, demak qo'shamiz.": "Wonderful! Since they got on they increase, so we add.",
    "Yo'lovchilar minsa avtobusdagilar soni ko'payadi, ayirish emas qo'shish kerak.": "If passengers get on the count increases, so we must add instead of subtract.",
    "Mingan yo'lovchilar sonini qo'shishimiz kerak. Matematik ifodamiz: 12 + 4. Buni hisoblang-chi?": "We need to add the passengers who got on. Our mathematical expression is 12 + 4. Calculate this:",
    "Barakalla! Oxirgi qadam: **12 ga 4 ni qo'shsak necha bo'ladi?** 🚌": "Well done! The final step: **What is 12 plus 4?** 🚌",
    "🎉 **MASALA YECHILDI!** 🎉\n\nMasala to'g'ri yechildi! Avtobusda jami **16 nafar yo'lovchi** qoldi (18 - 6 + 4 = 16).\n\nOfarin! Fikrlashda davom etamiz!": "🎉 **PROBLEM SOLVED!** 🎉\n\nThe problem was solved correctly! There are **16 passengers** left in total (18 - 6 + 4 = 16).\n\nWell done! Let's continue thinking!",

    // Book Mathematics 2: Layla's flowers
    "Salom! Matematika 2-sinfdan 24-mashqni birgalikda fikrlab yechamiz:\n\n**Layloning 14 ta atirguli bor. Singlisida esa undan 6 ta ko'p atirgul bor. Singlisida nechta atirgul bor?**\n\nSinglisining gullari Laylonikidan ko'pmi yoki kam?": "Hello! Let's solve exercise 24 from the 2nd-grade math textbook together:\n\n**Layla has 14 roses. Her sister has 6 more roses than her. How many roses does the sister have?**\n\nAre the sister's flowers more or fewer than Layla's?",
    "Singlisida gullar 6 ta ko'p bo'lsa, ularni topish uchun qaysi amaldan foydalanamiz?": "If the sister has 6 more flowers, which operation do we use to find them?",
    "Ko'p bo'lgani sababli qo'shamiz: 14 + 6. Qani, buni hisoblang-chi?": "Since it is more we add: 14 + 6. Let's calculate this:",
    "Katta yutuq! 14 ga 6 ni qo'shsak necha bo'ladi? 🌹": "Great milestone! What is 14 plus 6? 🌹",
    "🎉 **MASALA YECHILDI!** 🎉\n\nJuda to'g'ri yechim! Layloning singlisida **20 ta atirgul** bor (14 + 6 = 20).\n\nSiz haqiqiy bilmdonsiz! Keyingi masalaga o'tamizmi?": "🎉 **PROBLEM SOLVED!** 🎉\n\nExactly correct solution! Layla's sister has **20 roses** (14 + 6 = 20).\n\nYou are a true scholar! Shall we move to the next problem?",

    // Book Mathematics 3: Olma ko'chatlari
    "Salom! Matematika 3-sinf darsligidan 15-mashqni yechamiz:\n\n**Bog'bon 32 tup olma ko'chatini 4 qatorga teng qilib ekdi. Har bir qatorga nechtadan ko'chat ekilgan?**\n\nKo'chatlarni qatorlarga teng taqsimlash uchun qaysi amaldan foydalanamiz?": "Hello! Let's solve exercise 15 from the 3rd-grade math textbook:\n\n**A gardener planted 32 apple seedlings equally in 4 rows. How many seedlings are planted in each row?**\n\nWhich operation do we use to distribute the seedlings equally in rows?",
    "Zo'r! Demak, ifodamiz: **32 / 4**. Endi ko'paytirish jadvalidan foydalanib 32 ni 4 ga bo'lsak necha chiqishini ayting-chi? 🌳": "Great! So, our expression is **32 / 4**. Now, using the multiplication table, what is 32 divided by 4? 🌳",
    "🎉 **MASALA YECHILDI!** 🎉\n\nJuda chiroyli hisob-kitob! Har bir qatorga **8 tupdan** olma ko'chati ekilgan (32 / 4 = 8).\n\nSiz bilan faxrlanaman! Sokratik AI darslarda omad tilaydi!": "🎉 **PROBLEM SOLVED!** 🎉\n\nVery nice calculation! **8 apple seedlings** were planted in each row (32 / 4 = 8).\n\nI'm proud of you! Socratic AI wishes you luck in your classes!",

    // Custom Book: Jamila's books
    "Salom! Yuklangan kitobingizdagi 1-masalani yechamiz:\n\n**Jamila 3 ta kitob sotib oldi. Har bir kitob 8000 so'm turadi. U jami qancha pul sarflagan?**\n\nJami pulni topish uchun qaysi amalni bajaramiz?": "Hello! Let's solve the 1st problem from your uploaded book:\n\n**Jamila bought 3 books. Each book costs 8000 sums. How much money did she spend in total?**\n\nWhich operation do we perform to find the total money?",
    "Barakalla! Endi hisob-kitob: **3 ni 8000 ga ko'paytirsak necha bo'ladi?** (Avval 3 ni 8 ga ko'paytirib, keyin nollarni yozing!) 💸": "Well done! Now calculate: **What is 3 multiplied by 8000?** (First multiply 3 by 8, then add the zeros!) 💸",
    "🎉 **MASALA YECHILDI!** 🎉\n\nJuda to'g'ri yechim! Jamila jami **24 000 so'm** pul sarflagan (3 * 8000 = 24 000).\n\nSiz ajoyib matematika yulduzisiz! Kitobingizdagi keyingi misollarni yuklashingiz va yechishingiz mumkin!": "🎉 **PROBLEM SOLVED!** 🎉\n\nExactly correct solution! Jamila spent **24,000 sums** in total (3 * 8000 = 24,000).\n\nYou are a wonderful math star! You can continue uploading and solving more problems from your book!",
  };

  function getLocalizedText(text, elementContext = "message") {
    const englishText = translationDictionary[text];
    if (chatLanguageMode === "bilingual" && englishText) {
      if (elementContext === "message") {
        return `${text}<div class="lang-divider"></div><div class="msg-en-text">${englishText}</div>`;
      } else if (elementContext === "choice") {
        return `${text}<div class="option-en-text">${englishText}</div>`;
      } else if (elementContext === "system") {
        return `${text} | ${englishText}`;
      }
    } else if (chatLanguageMode === "en" && englishText) {
      return englishText;
    }
    return text;
  }

  function t(text) {
    return getLocalizedText(text, "message");
  }

  let hasUserInteracted = false;
  const unlockAudio = () => {
    hasUserInteracted = true;
    try {
      window.speechSynthesis.cancel();
    } catch(e) {}
  };
  document.addEventListener("click", unlockAudio, { capture: true, once: true });
  document.addEventListener("touchstart", unlockAudio, { capture: true, once: true });
  document.addEventListener("keydown", unlockAudio, { capture: true, once: true });

  function speakText(text, forcedLang) {
    if (synth.muted) return;
    
    // Prevent browser autoplay block queue-stalling bug
    if (!hasUserInteracted) {
      console.log("Speech synthesis deferred: awaiting first user interaction.");
      return;
    }
    
    let speakLang = forcedLang || chatLanguageMode;
    if (speakLang === "bilingual") {
      speakLang = "uz";
    }

    let cleanText = text;
    if (speakLang === "en" && translationDictionary[cleanText]) {
      cleanText = translationDictionary[cleanText];
    }

    // Clean speech text
    cleanText = cleanText.replace(/<[^>]*>/g, "");
    cleanText = cleanText.replace(/\*\*/g, "");
    cleanText = cleanText.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF]/g, "");
    cleanText = cleanText.replace(/\n/g, ". ").trim();

    window.speechSynthesis.cancel();
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }

    if (speakLang === "en") {
      // English Voice Speech
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const browserVoices = window.speechSynthesis.getVoices();
      // Prioritize English voices
      const selectedVoice = browserVoices.find(v => v.lang.toLowerCase().startsWith("en")) || browserVoices[0];
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.rate = 0.94; // friendly pace
      utterance.pitch = 1.05;
      window.speechSynthesis.speak(utterance);
    } else {
      // Uzbek Voice hybrid fallback Speech
      const browserVoices = window.speechSynthesis.getVoices();
      const hasNativeUzbek = browserVoices.some(v => v.lang.toLowerCase().startsWith("uz"));

      if (hasNativeUzbek) {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const selectedVoice = browserVoices.find(v => v.lang.toLowerCase().startsWith("uz"));
        utterance.voice = selectedVoice;
        utterance.rate = 0.92;
        utterance.pitch = 1.05;
        window.speechSynthesis.speak(utterance);
      } else {
        const sentences = cleanText.match(/[^.!?]+[.!?]*/g) || [cleanText];
        let index = 0;

        function playNextSentence() {
          if (index >= sentences.length || synth.muted) return;
          const sentenceText = sentences[index].trim();
          if (sentenceText.length === 0) {
            index++;
            playNextSentence();
            return;
          }

          const url = "https://translate.google.com/translate_tts?ie=UTF-8&tl=uz&client=tw-ob&q=" + encodeURIComponent(sentenceText);
          currentAudio = new Audio(url);
          currentAudio.onended = () => {
            index++;
            playNextSentence();
          };
          currentAudio.onerror = () => {
            speakWebSpeechFallback(cleanText);
          };
          currentAudio.play().catch(() => {
            speakWebSpeechFallback(cleanText);
          });
        }

        playNextSentence();
      }
    }
  }

  function speakWebSpeechFallback(cleanText) {
    const browserVoices = window.speechSynthesis.getVoices();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const selectedVoice = browserVoices.find(v => v.lang.toLowerCase().startsWith("tr")) || browserVoices[0];
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  }

  // Pre-load voices list for Chrome/Safari compatibility
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };

  // --- STATE VARIABLES ---
  let currentTask = "task1";
  let currentAudio = null;
  let currentState = "init";
  let score = 0;
  let hasMadeWrongChoice = false; // logic to check "Mustaqil Fikrlovchi" badge
  
  // Avatar Shop state
  let currentAvatar = "🐰";
  let currentAvatarName = "Tolibbek (Quyoncha)";
  let unlockedAvatars = {
    rabbit: true,
    sino: false,
    xorazmiy: false
  };

  const avatarDetails = {
    rabbit: { emoji: "🐰", name: "Tolibbek (Quyoncha)" },
    sino: { emoji: "👨‍⚕️", name: "Tolibbek (Ibn Sino)" },
    xorazmiy: { emoji: "🧮", name: "Tolibbek (Al-Xorazmiy)" }
  };

  // Achievements state
  let unlockedBadges = {
    logic: false,
    geometry: false,
    perfect: false
  };

  // --- DIALOGUE DATA (SOCRATIC METHOD STATE MACHINE IN UZBEK) ---
  const dialogueData = {
    task1: {
      init: {
        tutorMsg: "Salom! Men Tolibbekman. Keling, birgalikda bu masalani yechamiz:\n\n**Ahmadning 12 ta olmasi bor edi. U 4 tasini ukasiga berdi. Unda nechta olma qoldi?**\n\nMasalani yechishni nimadan boshlaymiz?",
        choices: [
          { text: "Ahmadning jami olmalarini aniqlashdan", correct: true, nextState: "step1", feedback: "Barakalla! Masala shartini tahlil qilish juda muhim." },
          { text: "Shunchaki 12 ga 4 ni qo'shib yuboraman", correct: false, nextState: "wrong_add", feedback: "Shoshilmaylik. Yechishdan oldin fikrlab olaylik." },
          { text: "Menga tayyor javobni ayta qoling", correct: false, nextState: "ask_direct", feedback: "Tayyor javobni ko'chirsak, miyamiz dangasa bo'lib qoladi-ku! Keling, birga yechamiz." }
        ]
      },
      wrong_add: {
        tutorMsg: "Ahmad olmalarini ukasiga bersa, uning olmalari ko'payadimi yoki kamayadimi? 🍎",
        choices: [
          { text: "Albatta kamayadi", correct: true, nextState: "step2", feedback: "Juda to'g'ri! Berib yuborgach kamayadi." },
          { text: "Ko'payadi", correct: false, nextState: "explain_decrease", feedback: "Tasavvur qil: senda 12 ta olma bor, 4 tasini berib yubording. Sendagi olmalar ko'payadimi?" }
        ]
      },
      ask_direct: {
        tutorMsg: "Xafa bo'lish yo'q, men senga yo'l ko'rsataman. Qara, Ahmad olmalarini ukasiga berdi. Demak uning olmalari kamaydi, to'g'rimi?",
        choices: [
          { text: "Ha, kamaydi", correct: true, nextState: "step2", feedback: "Ajoyib!" },
          { text: "Yo'q, o'zgarmadi", correct: false, nextState: "explain_decrease", feedback: "Qanday qilib o'zgarmaydi? Olmalar berib yuborildi-ku!" }
        ]
      },
      explain_decrease: {
        tutorMsg: "Keling, tasavvur qilamiz: Oldingda 12 ta olma turibdi. 4 tasini ukangga olib berding. Olmalaring kamayadimi yoki ko'payadi?",
        choices: [
          { text: "Kamayadi", correct: true, nextState: "step2", feedback: "To'ppa-to'g'ri! Kamayadi." }
        ]
      },
      step1: {
        tutorMsg: "Juda yaxshi! Demak, Ahmadning boshida 12 ta olmasi bor edi. U 4 tasini ukasiga berdi. Berib yuborgandan keyin olmalari soni kamaydimi yoki ko'paydimi?",
        choices: [
          { text: "Kamaydi", correct: true, nextState: "step2", feedback: "Ofarin! Aynan shunday." },
          { text: "Ko'paydi", correct: false, nextState: "explain_decrease", feedback: "Qayta o'ylab ko'r, berib yuborsa olmalar kamayadimi?" }
        ]
      },
      step2: {
        tutorMsg: "Juda to'g'ri! Ahmadning olmalari kamaydi. Sonlar kamaysa, biz qaysi matematik amaldan foydalanamiz? Qo'shish (+)mi yoki ayirish (-)mi? ➖",
        choices: [
          { text: "Ayirish amalidan (-)", correct: true, nextState: "step3", feedback: "Katta yutuq! Ayirish amali sonlarni kichraytiradi." },
          { text: "Qo'shish amalidan (+)", correct: false, nextState: "wrong_operator", feedback: "O'ylab ko'raylik. Qo'shsak, sonlar kattalashadi-ku?" }
        ]
      },
      wrong_operator: {
        tutorMsg: "Agar qo'shsak, olmalar soni 12 tadan ko'payib ketadi. Ammo Ahmad olmalarini berib yubordi. Demak qaysi amal bo'ladi?",
        choices: [
          { text: "Ayirish amali (-)", correct: true, nextState: "step3", feedback: "To'g'ri topding!" }
        ]
      },
      step3: {
        tutorMsg: "Ajoyib! Demak, ayirish amali. Buni ifoda ko'rinishida qanday yozamiz? Boshlang'ich olmalar sonidan ukasiga berganini ayiramiz, to'g'rimi? Qani yozib ko'r-chi:",
        choices: [
          { text: "12 - 4", correct: true, nextState: "final_calc", feedback: "Daho! Matematik ifodamiz tayyor: 12 - 4." },
          { text: "4 - 12", correct: false, nextState: "wrong_order", feedback: "Kichik sondan katta sonni hozircha ayira olmaymiz. Boshida 12 ta olma bor edi." }
        ]
      },
      wrong_order: {
        tutorMsg: "Boshida olmalar ko'p edi (12 ta). Ukasiga esa kamroq (4 ta) berdi. Shuning uchun ko'pidan kamini ayiramiz:",
        choices: [
          { text: "12 - 4", correct: true, nextState: "final_calc", feedback: "To'g'ri!" }
        ]
      },
      final_calc: {
        tutorMsg: "Barakalla! Endi oxirgi qadam: **12 dan 4 ni ayirsak nechchi qoladi?** Barmoqlaringizda yoki hayolan hisoblang! 🧮",
        choices: [
          { text: "8 ta olma", correct: true, nextState: "success_state", feedback: "Ura! To'g'ri yechdingiz! Fikrlash sizga yordam berdi!" },
          { text: "6 ta olma", correct: false, nextState: "wrong_calc", feedback: "Deyarli yaqin, lekin biroz adashting." },
          { text: "10 ta olma", correct: false, nextState: "wrong_calc", feedback: "Biroz ko'proq aytib yubording, qaytadan hisobla." }
        ]
      },
      wrong_calc: {
        tutorMsg: "Keling, 12 dan 4 ta orqaga sanaymiz: 11, 10, 9... Qani keyingi sonni siz ayting-chi?",
        choices: [
          { text: "8 ta olma qoladi", correct: true, nextState: "success_state", feedback: "Juda to'g'ri! Ofarin!" }
        ]
      },
      success_state: {
        tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nSiz mustaqil fikrlab masalani yechdingiz! Ahmadda **8 ta olma** qoldi.\n\nSokratik AI senga o'rganishda davom etishni maslahat beradi. Chap tarafdagi paneldan keyingi masalalarni tanlab sinab ko'rishingiz mumkin!",
        choices: []
      }
    },
    task4: {
      init: {
        tutorMsg: "Salom! Keling, ushbu qiziqarli 2-sinf masalasini birgalikda yechamiz:\n\n**Sinfda 15 ta o'g'il bola va ulardan 4 ta kam qiz bola bor. Sinfda jami nechta o'quvchi bor?**\n\nMasalani yechishni nimadan boshlaymiz?",
        choices: [
          { text: "Qiz bolalar sonini aniqlashdan", correct: true, nextState: "step1", feedback: "Juda to'g'ri! Avval qiz bolalar sonini bilib olishimiz kerak." },
          { text: "15 ga 4 ni qo'shib yuboraman", correct: false, nextState: "wrong_add_direct", feedback: "Shoshilmaylik. Masala shartida qiz bolalar o'g'il bolalardan kamroq deyilgan." },
          { text: "Jami bolalarni o'g'il bolalar soniga tenglashtiramiz", correct: false, nextState: "wrong_balance", feedback: "Keling, avval shartni tushunib olaylik. Qizlar o'g'illardan 4 ta kam." }
        ]
      },
      wrong_add_direct: {
        tutorMsg: "Masala shartida qiz bolalar o'g'il bolalardan **4 ta kam** deyilgan. O'g'il bolalar 15 ta bo'lsa, qiz bolalar sonini qaysi amal bilan topamiz?",
        choices: [
          { text: "Ayirish amali (15 - 4)", correct: true, nextState: "step1", feedback: "To'ppa-to'g'ri! Ayirish amali orqali kamligini topamiz." },
          { text: "Qo'shish amali (15 + 4)", correct: false, nextState: "explain_less", feedback: "Qo'shsak qizlar soni ko'payib ketadi-ku. Ular o'g'il bolalardan kam deyilgan." }
        ]
      },
      wrong_balance: {
        tutorMsg: "Qizlar soni o'g'il bolalarniki bilan teng emas, ular 4 taga kamroq. Avval qiz bolalar sonini topib olamizmi?",
        choices: [
          { text: "Ha, avval qizlar sonini topamiz", correct: true, nextState: "step1", feedback: "Ajoyib boshlanish!" }
        ]
      },
      explain_less: {
        tutorMsg: "Tasavvur qiling: sinfda 15 ta o'g'il bola bor. Qizlar esa ulardan 4 ta kam. Demak qizlar 15 tadan kamroq bo'lishi kerak. Qizlar sonini topish uchun ayiramizmi yoki qo'shamizmi?",
        choices: [
          { text: "Ayiramiz (15 - 4)", correct: true, nextState: "step1", feedback: "Barakalla! To'g'ri." }
        ]
      },
      step1: {
        tutorMsg: "Juda yaxshi! Qizlar o'g'il bolalardan (15 ta) 4 ta kam bo'lsa, qizlar sonini topish uchun **15 dan 4 ni ayiramiz**. Qani hisoblang-chi, nechta qiz bola bor?",
        choices: [
          { text: "11 ta qiz bola", correct: true, nextState: "step2", feedback: "Ofarin! Sinfda 11 ta qiz bola bor ekan." },
          { text: "12 ta qiz bola", correct: false, nextState: "wrong_calc_girls", feedback: "Biroz adashdingiz. 15 dan 4 ni qaytadan ayirib ko'ring." }
        ]
      },
      wrong_calc_girls: {
        tutorMsg: "Keling, 15 dan 4 son orqaga sanaymiz: 14, 13, 12... Keyingi son qaysi?",
        choices: [
          { text: "11 ta qiz bola", correct: true, nextState: "step2", feedback: "To'g'ri! Barakalla." }
        ]
      },
      step2: {
        tutorMsg: "Zo'r! Endi bizda barcha ma'lumotlar bor:\n• O'g'il bolalar: **15 ta**\n• Qiz bolalar: **11 ta**\n\nSinfdagi **jami** o'quvchilar sonini qanday topamiz?",
        choices: [
          { text: "O'g'illar va qizlar sonini qo'shamiz (15 + 11)", correct: true, nextState: "step3", feedback: "Juda to'g'ri! Jami sonni topish uchun ularni qo'shish kerak." },
          { text: "Ularni bir-biridan ayiramiz (15 - 11)", correct: false, nextState: "wrong_total_action", feedback: "Ayirsak, ularning farqi kelib chiqadi. Bizga esa jami soni kerak." }
        ]
      },
      wrong_total_action: {
        tutorMsg: "Jami o'quvchilarni topish uchun sinfgagi o'g'il bolalar va qiz bolalar sonini birlashtirishimiz, ya'ni qo'shishimiz kerak, to'g'rimi?",
        choices: [
          { text: "Ha, qo'shamiz (15 + 11)", correct: true, nextState: "step3", feedback: "Aynan shunday!" }
        ]
      },
      step3: {
        tutorMsg: "Matematik ifodamiz tayyor: **15 + 11**. Endi oxirgi qadam: sinfda jami nechta o'quvchi borligini hisoblang! 🏫",
        choices: [
          { text: "26 ta o'quvchi", correct: true, nextState: "success_state", feedback: "Ura! To'g'ri topdingiz! Masalani juda chiroyli yechdingiz!" },
          { text: "25 ta o'quvchi", correct: false, nextState: "wrong_final_calc", feedback: "Deyarli yaqin keldingiz, lekin birliklar xonasini qayta qo'shing (5 + 1)." }
        ]
      },
      wrong_final_calc: {
        tutorMsg: "Qayta hisoblaymiz: 15 ga 10 ni qo'shsak 25 bo'ladi. Yana 1 ni qo'shsak-chi?",
        choices: [
          { text: "26 ta o'quvchi bo'ladi", correct: true, nextState: "success_state", feedback: "To'ppa-to'g'ri!" }
        ]
      },
      success_state: {
        tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nSiz mustaqil fikrlab masalani yechdingiz! Sinfda jami **26 ta o'quvchi** bor (15 o'g'il va 11 qiz).\n\nSiz ajoyib o'quvchisiz! Chap tarafdagi paneldan boshqa masalalarni tanlab davom etishingiz mumkin!",
        choices: []
      }
    },
    task2: { // Qutidagi sharlar (Logical Reasoning)
      init: {
        tutorMsg: "Mantiqiy masalalarni yaxshi ko'rasizmi? Keling, buni yechamiz:\n\n**Qutida jami 15 ta oq va ko'k sharlar bor. Oq sharlar ko'k sharlardan 3 ta ko'p. Qutida nechta oq shar bor?**\n\nQanday yo'l tutamiz?",
        choices: [
          { text: "Boshida 3 ta ortiqcha oq sharni olib turamiz", correct: true, nextState: "step1", feedback: "Ajoyib strategiya! Tenglashtirish usulidan foydalanamiz." },
          { text: "15 ni teng ikkiga bo'lib qo'yamiz", correct: false, nextState: "wrong_split", feedback: "Lekin 15 ni teng ikkiga bo'lganda butun son chiqmaydi-ku." },
          { text: "Taxminan 10 ta deb belgilayman", correct: false, nextState: "wrong_guess", feedback: "Taxmin qilish emas, aniq hisoblashni o'rganamiz!" }
        ]
      },
      wrong_split: {
        tutorMsg: "15 - toq son. Uni bo'lsa 7.5 tadan tushadi. Sharlarni esa yarimta qilib bo'lmaydi. Keling, 3 ta ortiqcha sharni vaqtincha chetga olib turamiz. Shunda nechta shar qoladi? ⚪🔵",
        choices: [
          { text: "15 - 3 = 12 ta shar qoladi", correct: true, nextState: "step2", feedback: "Barakalla! To'g'ri." }
        ]
      },
      wrong_guess: {
        tutorMsg: "Keling, mantiqiy yondashamiz. Oq sharlar ko'kdan ko'proq. 3 tasini vaqtincha olib qo'ysak, sharlar soni tenglashadi. 15 tadan 3 tasini olib qo'ysak, nechta qoladi?",
        choices: [
          { text: "12 ta", correct: true, nextState: "step2", feedback: "To'g'ri!" }
        ]
      },
      step1: {
        tutorMsg: "To'ppa-to'g'ri! Agar boyagi 3 ta ortiqcha oq sharni olib tursak, qutida oq va ko'k sharlar soni teng bo'lib qoladi. Qutida nechta shar qoladi?",
        choices: [
          { text: "12 ta shar (15 - 3)", correct: true, nextState: "step2", feedback: "Juda to'g'ri!" }
        ]
      },
      step2: {
        tutorMsg: "Endi 12 ta shar qoldi va ularning oq hamda ko'k soni mutlaqo teng. Demak, 12 ni oq va ko'k o'rtasida teng bo'lish uchun uni nechaga bo'lamiz? ⚖️",
        choices: [
          { text: "2 ga bo'lamiz", correct: true, nextState: "step3", feedback: "Zo'r! Ikki xil rang borligi uchun 2 ga bo'lamiz." },
          { text: "3 ga bo'lamiz", correct: false, nextState: "wrong_divide", feedback: "Ranglarimiz faqat oq va ko'k, ya'ni 2 xil. Nega 3 ga bo'lamiz?" }
        ]
      },
      wrong_divide: {
        tutorMsg: "Bizda faqat ikki xil rangdagi sharlar bor (oq va ko'k). Ularni teng bo'lish uchun 12 ni 2 ga bo'lamiz, to'g'rimi?",
        choices: [
          { text: "Ha, 2 ga bo'lamiz", correct: true, nextState: "step3", feedback: "Aynan!" }
        ]
      },
      step3: {
        tutorMsg: "Ofarin! 12 ni 2 ga bo'lsak, nechtadan to'g'ri keladi? Bu har bir rangdagi sharlarning teng miqdori bo'ladi.",
        choices: [
          { text: "6 tadan (12 / 2)", correct: true, nextState: "step4", feedback: "Juda to'g'ri! Demak ko'k sharlar 6 ta, oq sharlar ham hozircha 6 ta." },
          { text: "5 tadan", correct: false, nextState: "wrong_calc_div", feedback: "Hisoblashda biroz adashting. 6 * 2 nechchi bo'lardi?" }
        ]
      },
      wrong_calc_div: {
        tutorMsg: "Qayta hisoblab ko'r: 12 ni 2 ta teng qismga ajratsak nechchidan bo'ladi?",
        choices: [
          { text: "6 tadan", correct: true, nextState: "step4", feedback: "To'g'ri!" }
        ]
      },
      step4: {
        tutorMsg: "Ajoyib! Demak, ko'k sharlar 6 ta ekan. Oq sharlar esa ko'k sharlardan **3 ta ko'p** edi. Boya biz 3 ta oq sharni olib qo'ygan edik, endi ularni qaytaramiz. Oq sharlar jami nechta bo'ladi?",
        choices: [
          { text: "6 + 3 = 9 ta oq shar (To'g'ri!)", correct: true, nextState: "success_state", feedback: "Super! Siz haqiqiy detektivsiz! Javob: 9 ta oq shar!" },
          { text: "6 ta oq shar", correct: false, nextState: "wrong_add_back", feedback: "3 ta ortiqcha sharni qo'shishni unutdingiz-ku." }
        ]
      },
      wrong_add_back: {
        tutorMsg: "Boya olib qo'ygan 3 ta oq sharni 6 taga qo'shib qo'yishimiz kerak. Shunda necha bo'ladi?",
        choices: [
          { text: "9 ta oq shar bo'ladi", correct: true, nextState: "success_state", feedback: "Barakalla!" }
        ]
      },
      success_state: {
        tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nJuda chiroyli mantiqiy yechim! Javob: Qutida **9 ta oq** va **6 ta ko'k shar** bor. Jami: 9 + 6 = 15 ta shar. Oq sharlar ko'kdan 3 ta ko'p!\n\nSiz bilan faxrlanaman! Keyingi masalaga o'tamizmi?",
        choices: []
      }
    },
    task3: {
      init: {
        tutorMsg: "Keling geometriya dunyosiga kiramiz! 📐\n\n**To'g'ri to'rtburchakning bo'yi 8 sm, eni esa bo'yidan 2 sm qisqa. Uning yuzini (S) toping.**\n\nBirinchi qadamda nimani aniqlaymiz?",
        choices: [
          { text: "To'rtburchakning enini aniqlaymiz", correct: true, nextState: "step1", feedback: "To'g'ri! Enini bilmasdan yuzani topib bo'lmaydi." },
          { text: "Shunchaki 8 ni 2 ga ko'paytiramiz", correct: false, nextState: "wrong_geometry_mult", feedback: "Shoshilmang. 2 sm eni emas, u bo'yidan 2 sm qisqa." }
        ]
      },
      wrong_geometry_mult: {
        tutorMsg: "Masala shartiga qarang: eni 2 sm emas, bo'yidan (8 sm) 2 sm qisqaroq. Avval enini topamiz. Qisqa bo'lsa qaysi amal bo'ladi?",
        choices: [
          { text: "Ayirish amali: eni = 8 - 2", correct: true, nextState: "step1", feedback: "To'g'ri! Enini ayirib topamiz." }
        ]
      },
      step1: {
        tutorMsg: "Ajoyib! To'rtburchakning eni bo'yidan 2 sm qisqa. Demak, uning eni necha santimetrga teng bo'ladi?",
        choices: [
          { text: "6 sm (8 - 2)", correct: true, nextState: "step2", feedback: "Barakalla! Eni 6 sm." },
          { text: "10 sm (8 + 2)", correct: false, nextState: "wrong_geo_add", feedback: "Qisqa deyilyapti, qo'shish emas, ayirish kerak bo'ladi-ku?" }
        ]
      },
      wrong_geo_add: {
        tutorMsg: "Eni bo'yidan 'qisqa' deb aytilgan. Shuning uchun 8 dan 2 ni ayiramiz. Eni nechchi chiqadi?",
        choices: [
          { text: "6 sm bo'ladi", correct: true, nextState: "step2", feedback: "To'g'ri!" }
        ]
      },
      step2: {
        tutorMsg: "Demak, bo'yi **8 sm**, eni esa **6 sm**. Endi to'g'ri to'rtburchakning yuzini (S) topish formulasini yodga olamiz. Formula qanday edi? 🔲",
        choices: [
          { text: "S = a * b (Bo'yini eniga ko'paytiramiz)", correct: true, nextState: "step3", feedback: "Juda to'g'ri! Yuzani topish uchun bo'yi eniga ko'paytiriladi." },
          { text: "P = 2 * (a + b) (Perimetr formulasi)", correct: false, nextState: "wrong_geo_formula", feedback: "Bu formula perimetr (atrofi uzunligi) uchun. Bizga esa yuza (S) kerak." }
        ]
      },
      wrong_geo_formula: {
        tutorMsg: "Yodda tuting: Yuz shaklning ichki qismi o'lchovidir. Uni topish uchun bo'yi (a) eniga (b) ko'paytiriladi: S = a * b. Qaysi amalni bajaramiz?",
        choices: [
          { text: "Ko'paytirish (S = a * b)", correct: true, nextState: "step3", feedback: "Aynan!" }
        ]
      },
      step3: {
        tutorMsg: "Juda yaxshi. Demak bo'yi 8 sm ni eni 6 sm ga ko'paytiramiz. Qani, hisoblab ko'ring-chi, necha chiqadi? ✖️",
        choices: [
          { text: "48 kv.sm (8 * 6)", correct: true, nextState: "success_state", feedback: "Ajoyib! Geometriyani a'lo darajada o'zlashtiryapsiz! Javob: 48 kv.sm." },
          { text: "14 kv.sm (8 + 6)", correct: false, nextState: "wrong_mult_calc", feedback: "Siz sonlarni qo'shib yubordingiz. Biz ko'paytirishimiz kerak." }
        ]
      },
      wrong_mult_calc: {
        tutorMsg: "Keling, ko'paytirish jadvalini yodga olamiz: 8 karra 6 nechchi bo'lardi? Yoki 6 karra 8?",
        choices: [
          { text: "48 kv.sm bo'ladi", correct: true, nextState: "success_state", feedback: "Barakalla!" }
        ]
      },
      success_state: {
        tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nJuda to'g'ri yechim! To'rtburchakning yuzi **48 kv.sm** ga teng (S = 8 * 6 = 48). Siz ajoyib matematik qobiliyatga egasiz!\n\nTolibbek AI virtual repetitori senga yana yutuqlarni tilaydi!",
        choices: []
      }
    }
  };

  // --- CORE DOM ELEMENTS ---
  const chatMessagesBox = document.getElementById("chat-messages-box");
  const chatOptionsContainer = document.getElementById("chat-options-container");
  const scoreCounter = document.getElementById("score-counter");
  const presetBtns = document.querySelectorAll(".preset-btn");
  
  // OCR elements
  const ocrDropzone = document.getElementById("ocr-dropzone");
  const ocrFile = document.getElementById("ocr-file");
  const ocrScannerLine = ocrDropzone.querySelector(".ocr-scanner-line");
  const ocrStatusMsg = ocrDropzone.querySelector(".ocr-status-msg");
  
  // Voice elements
  const voiceBtn = document.getElementById("voice-btn");
  const waveParticles = voiceBtn.querySelector(".wave-particles");
  const micIcon = voiceBtn.querySelector(".mic-icon");
  const voiceStatusMsg = voiceBtn.querySelector(".voice-status-msg");

  // Dashboard elements
  const periodBtns = document.querySelectorAll(".period-btn");
  const radarArea = document.getElementById("radar-data-area");
  const radarDots = document.querySelectorAll(".radar-dot");
  const totalSolvedNum = document.getElementById("total-solved-num");
  const averageTimeNum = document.getElementById("average-time-num");
  const reportLeadText = document.getElementById("report-lead-text");
  const aiRecText = document.getElementById("ai-rec-text");

  // Pricing Elements
  const pricingToggle = document.getElementById("pricing-toggle");
  const schoolCard = document.getElementById("school-card");
  const b2cLabel = document.getElementById("b2c-label");
  const b2bLabel = document.getElementById("b2b-label");

  // Contact Form
  const contactForm = document.getElementById("contact-form");
  const formSuccess = document.getElementById("form-success");

  // Textbook selectors
  const textbookSelect = document.getElementById("textbook-select");
  const bookUploadInput = document.getElementById("book-upload-input");
  const bookExercisesList = document.getElementById("book-exercises-list");
  const textbookScanOverlay = document.getElementById("textbook-scan-overlay");
  const textbookScanText = document.getElementById("textbook-scan-text");

  // --- PREMIUM COMPONENT DOM ELEMENTS ---
  const langToggleBtn = document.getElementById("lang-toggle-btn");
  const muteToggleBtn = document.getElementById("mute-toggle-btn");
  const shopToggleBtn = document.getElementById("shop-toggle-btn");
  const closeShopBtn = document.getElementById("close-shop-btn");
  const shopDrawer = document.getElementById("shop-drawer");
  const activeTutorAvatar = document.getElementById("active-tutor-avatar");
  const activeTutorName = document.getElementById("active-tutor-name");
  
  // Achievements drawer
  const achievementsToggleBtn = document.getElementById("achievements-toggle-btn");
  const closeTrophiesBtn = document.getElementById("close-trophies-btn");
  const trophyDrawer = document.getElementById("trophy-drawer");


  // Dashboard view toggles
  const btnViewParent = document.getElementById("btn-view-parent");
  const btnViewTeacher = document.getElementById("btn-view-teacher");
  const parentViewContent = document.getElementById("parent-view-content");
  const teacherViewContent = document.getElementById("teacher-view-content");
  const parentPeriodBox = document.getElementById("parent-period-box");

  // PDF overlay elements
  const pdfReportBtn = document.getElementById("pdf-report-btn");
  const printReportModal = document.getElementById("print-report-modal");
  const btnClosePrintModal = document.getElementById("btn-close-print-modal");
  const btnTriggerPrint = document.getElementById("btn-trigger-print");
  const certDate = document.getElementById("cert-date");

  // Telegram bot panel preview
  const tgChatBody = document.getElementById("tg-chat-body");

  // --- LANGUAGE BILINGUAL TOGGLE BINDING ---
  // Initial state setup: Bilingual by default
  langToggleBtn.textContent = "🌐 UZ + EN";
  langToggleBtn.style.color = "#10b981";
  langToggleBtn.style.borderColor = "#10b981";
  langToggleBtn.style.background = "rgba(16, 185, 129, 0.08)";

  langToggleBtn.addEventListener("click", () => {
    // Cycle: bilingual -> uz -> en -> bilingual
    if (chatLanguageMode === "bilingual") {
      chatLanguageMode = "uz";
      langToggleBtn.textContent = "🇺🇿 O'zbekcha";
      langToggleBtn.style.color = "#3b82f6";
      langToggleBtn.style.borderColor = "#3b82f6";
      langToggleBtn.style.background = "rgba(59, 130, 246, 0.08)";
    } else if (chatLanguageMode === "uz") {
      chatLanguageMode = "en";
      langToggleBtn.textContent = "🇬🇧 English";
      langToggleBtn.style.color = "#ec4899";
      langToggleBtn.style.borderColor = "#ec4899";
      langToggleBtn.style.background = "rgba(236, 72, 153, 0.08)";
    } else {
      chatLanguageMode = "bilingual";
      langToggleBtn.textContent = "🌐 UZ + EN";
      langToggleBtn.style.color = "#10b981";
      langToggleBtn.style.borderColor = "#10b981";
      langToggleBtn.style.background = "rgba(16, 185, 129, 0.08)";
    }

    synth.playCorrect();

    // Re-render choices & entire history
    rebuildChatHistory();

    const taskData = dialogueData[currentTask];
    if (taskData && taskData[currentState]) {
      const stateData = taskData[currentState];
      
      // Instantly update options
      renderChoices(stateData.choices);
      
      // Stop ongoing voice and speak the tutor message in the new language
      speakText(stateData.tutorMsg);
    }
  });

  // --- AUDIO SYNTH MUTING TOGGLE BINDING ---
  muteToggleBtn.addEventListener("click", () => {
    synth.muted = !synth.muted;
    if (synth.muted) {
      muteToggleBtn.textContent = "🔇 Ovozsiz";
      muteToggleBtn.style.background = "rgba(239, 68, 68, 0.15)";
      muteToggleBtn.style.borderColor = "var(--error-red)";
      window.speechSynthesis.cancel(); // Mute speech immediately
      if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
      }
    } else {
      muteToggleBtn.textContent = "🔊 Ovozli";
      muteToggleBtn.style.background = "rgba(255, 255, 255, 0.04)";
      muteToggleBtn.style.borderColor = "var(--border-light)";
      synth.playCorrect(); // Test chime
    }
  });


  // --- AVATAR SHOP DRAWER TOGGLE ---
  shopToggleBtn.addEventListener("click", () => {
    synth.playCorrect();
    shopDrawer.classList.toggle("open");
    trophyDrawer.classList.remove("open");
  });

  closeShopBtn.addEventListener("click", () => {
    shopDrawer.classList.remove("open");
  });

  // Purchase/select avatar event mapping
  const shopItemElements = document.querySelectorAll(".shop-item");
  
  shopItemElements.forEach(item => {
    const cost = parseInt(item.getAttribute("data-cost") || "0");
    const avatarId = item.id.replace("shop-item-", "");
    const actionBtn = item.querySelector(".btn-avatar-action");

    if (actionBtn && avatarId && !avatarId.startsWith("badge")) {
      actionBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        
        if (!unlockedAvatars[avatarId]) {
          // Purchase path
          if (score >= cost) {
            score -= cost;
            scoreCounter.textContent = score;
            unlockedAvatars[avatarId] = true;
            
            synth.playSuccess();
            
            item.classList.remove("locked");
            item.classList.add("unlocked");
            actionBtn.textContent = "Tanlash";
            actionBtn.classList.remove("btn-primary");
            actionBtn.classList.add("btn-secondary");
            
            updateShopPurchaseButtons();
            renderSystemMessage(`🪙 Tabriklaymiz! "${avatarDetails[avatarId].name}" ustozi qulfdan ochildi!`);
          } else {
            synth.playWrong();
            alert(`Mablag' yetarli emas! Ushbu ustozni ochish uchun sizga ${cost} ta yulduzli ball kerak. Hozirgi ballaringiz: ${score} ⭐️. Masalalarni yechishda davom eting!`);
          }
        } else {
          // Select path
          selectAvatar(avatarId);
        }
      });
    }
  });

  function selectAvatar(avatarId) {
    currentAvatar = avatarDetails[avatarId].emoji;
    currentAvatarName = avatarDetails[avatarId].name;
    
    activeTutorAvatar.textContent = currentAvatar;
    activeTutorName.textContent = currentAvatarName;
    
    shopItemElements.forEach(item => {
      const actBtn = item.querySelector(".btn-avatar-action");
      const aId = item.id.replace("shop-item-", "");
      
      if (actBtn && !aId.startsWith("badge")) {
        item.classList.remove("active-item");
        if (unlockedAvatars[aId]) {
          actBtn.textContent = "Tanlash";
          actBtn.removeAttribute("disabled");
          actBtn.classList.remove("active-avatar");
        }
      }
    });

    const activeItem = document.getElementById(`shop-item-${avatarId}`);
    if (activeItem) {
      activeItem.classList.add("active-item");
      const activeBtn = activeItem.querySelector(".btn-avatar-action");
      activeBtn.textContent = "Tanlangan";
      activeBtn.setAttribute("disabled", "true");
      activeBtn.classList.add("active-avatar");
    }

    shopDrawer.classList.remove("open");
    synth.playCorrect();
    renderSystemMessage(`👨‍🏫 Virtual ustoz o'zgartirildi: ${currentAvatarName}`);
  }

  // --- TROPHY ACHIEVEMENTS DRAWER TOGGLE ---
  achievementsToggleBtn.addEventListener("click", () => {
    synth.playCorrect();
    trophyDrawer.classList.toggle("open");
    shopDrawer.classList.remove("open");
  });

  closeTrophiesBtn.addEventListener("click", () => {
    synth.playWrong();
    trophyDrawer.classList.remove("open");
  });

  function checkAchievementsUnlock() {
    // 1. Check Task 2 (Logic) solved
    if (currentTask === "task2" && currentState === "success_state" && !unlockedBadges.logic) {
      unlockedBadges.logic = true;
      unlockBadgeDOM("logic");
    }
    
    // 2. Check Task 3 (Geometry) solved
    if (currentTask === "task3" && currentState === "success_state" && !unlockedBadges.geometry) {
      unlockedBadges.geometry = true;
      unlockBadgeDOM("geometry");
    }

    // 3. Check Perfect Socratic Run solved
    if (currentState === "success_state" && !hasMadeWrongChoice && !unlockedBadges.perfect) {
      unlockedBadges.perfect = true;
      unlockBadgeDOM("perfect");
    }
  }

  function unlockBadgeDOM(badgeId) {
    const badgeItem = document.getElementById(`badge-${badgeId}`);
    if (badgeItem) {
      badgeItem.classList.remove("locked");
      badgeItem.classList.add("unlocked");
      
      const actBtn = badgeItem.querySelector(".btn-avatar-action");
      if (actBtn) {
        actBtn.textContent = "Ochildi 🏆";
        actBtn.classList.add("active-avatar");
      }
      
      synth.playSuccess();
      renderSystemMessage(`🏆 Katta yutuq! Siz yangi nishonni ochdingiz: "${badgeId === 'logic' ? 'Mantiq Qiroli' : badgeId === 'geometry' ? 'Yosh Al-Xorazmiy' : 'Mustaqil Fikrlovchi'}"!`);
    }
  }

  // --- SOCRATIC CHAT SIMULATOR ENGINE ---
  let chatHistory = [];

  function rebuildChatHistory() {
    chatMessagesBox.innerHTML = "";
    chatHistory.forEach(msg => {
      if (msg.sender === "system") {
        renderSystemMessage(msg.rawText, true);
      } else {
        renderMessage(msg.sender, msg.rawText, msg.isHint, true);
      }
    });
  }

  function initChat(taskName) {
    currentTask = taskName;
    currentState = "init";
    hasMadeWrongChoice = false; // Reset perfect run check
    chatMessagesBox.innerHTML = "";
    chatHistory = []; // Reset history
    
    renderMessage("tutor", dialogueData[currentTask].init.tutorMsg);
    renderChoices(dialogueData[currentTask].init.choices);
    speakText(dialogueData[currentTask].init.tutorMsg);
  }

  function renderMessage(sender, rawText, isHint = false, isReRender = false) {
    if (!isReRender) {
      chatHistory.push({ sender, rawText, isHint });
    }

    const bubble = document.createElement("div");
    bubble.classList.add("msg-bubble", sender);
    if (isHint) {
      bubble.classList.add("tutor-hint");
    }

    const avatar = document.createElement("div");
    avatar.classList.add("msg-avatar");
    avatar.textContent = sender === "tutor" ? (isHint ? "💡" : currentAvatar) : "🧒";

    const textBox = document.createElement("div");
    textBox.classList.add("msg-text-box");
    
    const localizedText = getLocalizedText(rawText, "message");

    // Markdown replacement
    let formattedText = localizedText.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    formattedText = formattedText.replace(/\n/g, "<br>");
    textBox.innerHTML = formattedText;

    // Append speaker TTS read button for tutor bubbles
    if (sender === "tutor" && !isHint) {
      const ttsWrapper = document.createElement("div");
      ttsWrapper.classList.add("msg-tts-wrapper");

      if (chatLanguageMode === "bilingual") {
        const uzBtn = document.createElement("button");
        uzBtn.classList.add("speech-bubble-speaker-btn");
        uzBtn.innerHTML = "🇺🇿";
        uzBtn.title = "O'zbekcha o'qish";
        uzBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          speakText(rawText, "uz");
        });

        const enBtn = document.createElement("button");
        enBtn.classList.add("speech-bubble-speaker-btn");
        enBtn.innerHTML = "🇬🇧";
        enBtn.title = "Read in English";
        enBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          speakText(rawText, "en");
        });

        ttsWrapper.appendChild(uzBtn);
        ttsWrapper.appendChild(enBtn);
      } else {
        const speakBtn = document.createElement("button");
        speakBtn.classList.add("speech-bubble-speaker-btn");
        speakBtn.innerHTML = "🔊";
        speakBtn.title = chatLanguageMode === "en" ? "Read out loud" : "Ovoz chiqarib o'qish";
        speakBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          speakText(rawText, chatLanguageMode);
        });
        ttsWrapper.appendChild(speakBtn);
      }
      textBox.appendChild(ttsWrapper);
    }

    bubble.appendChild(avatar);
    bubble.appendChild(textBox);
    chatMessagesBox.appendChild(bubble);

    // Scroll to bottom
    setTimeout(() => {
      chatMessagesBox.scrollTop = chatMessagesBox.scrollHeight;
    }, 50);
  }

  function renderSystemMessage(text, isReRender = false) {
    if (!isReRender) {
      chatHistory.push({ sender: "system", rawText: text });
    }

    const bubble = document.createElement("div");
    bubble.classList.add("msg-bubble", "system");

    const textBox = document.createElement("div");
    textBox.classList.add("msg-text-box");
    textBox.textContent = text;

    bubble.appendChild(textBox);
    chatMessagesBox.appendChild(bubble);
    
    setTimeout(() => {
      chatMessagesBox.scrollTop = chatMessagesBox.scrollHeight;
    }, 50);
  }

  function renderChoices(choices) {
    chatOptionsContainer.innerHTML = "";
    
    if (!choices || choices.length === 0) {
      chatOptionsContainer.innerHTML = `<p style='color:var(--text-muted);font-size:0.8rem;font-style:italic;'>${chatLanguageMode === "en" ? "Chat ended. Select another problem." : "Muloqot tugadi. Yangi misol tanlang."}</p>`;
      return;
    }

    choices.forEach(choice => {
      const btn = document.createElement("button");
      btn.classList.add("chat-option-btn");
      if (choice.correct) {
        btn.classList.add("correct-choice");
      }
      btn.innerHTML = getLocalizedText(choice.text, "choice");
      btn.addEventListener("click", () => handleChoiceSelect(choice));
      chatOptionsContainer.appendChild(btn);
    });
  }

  function handleChoiceSelect(choice) {
    // Render child response
    renderMessage("child", choice.text);
    chatOptionsContainer.innerHTML = ""; // Clear options

    // Sound and score calculations
    if (choice.correct) {
      synth.playCorrect();
      score += 15;
      scoreCounter.textContent = score;
      
      updateShopPurchaseButtons();

      scoreCounter.classList.add("animate-pulse");
      setTimeout(() => scoreCounter.classList.remove("animate-pulse"), 1000);
    } else {
      synth.playWrong();
      hasMadeWrongChoice = true; // Perfect run broken
    }

    // Delay for realistic tutor typing feel
    setTimeout(() => {
      if (choice.correct) {
        if (chatLanguageMode === "en") {
          renderSystemMessage("✨ Well done! +15 Points!");
        } else if (chatLanguageMode === "uz") {
          renderSystemMessage("✨ Barakalla! +15 Ball!");
        } else {
          renderSystemMessage("✨ Barakalla! +15 Ball! | ✨ Well done! +15 Points!");
        }
      } else {
        if (chatLanguageMode === "en") {
          renderSystemMessage("💡 Guided hint:");
        } else if (chatLanguageMode === "uz") {
          renderSystemMessage("💡 Yo'naltiruvchi maslahat:");
        } else {
          renderSystemMessage("💡 Yo'naltiruvchi maslahat: | 💡 Guided hint:");
        }
      }

      // Render Feedback & Tutor response
      if (choice.feedback) {
        renderMessage("tutor", choice.feedback, !choice.correct);
      }

      setTimeout(() => {
        const nextStateData = dialogueData[currentTask][choice.nextState];
        if (nextStateData) {
          currentState = choice.nextState;
          renderMessage("tutor", nextStateData.tutorMsg);
          renderChoices(nextStateData.choices);
          
          speakText(nextStateData.tutorMsg);
          
          // Victory fanfare if completed
          if (choice.nextState === "success_state") {
            synth.playSuccess();
            checkAchievementsUnlock(); // Check nishonlar criteria
          }
        }
      }, 800);
    }, 600);
  }

  function updateShopPurchaseButtons() {
    shopItemElements.forEach(item => {
      const cost = parseInt(item.getAttribute("data-cost") || "0");
      const avatarId = item.id.replace("shop-item-", "");
      const actionBtn = item.querySelector(".btn-avatar-action");

      if (actionBtn && avatarId && !avatarId.startsWith("badge") && !unlockedAvatars[avatarId]) {
        if (score >= cost) {
          actionBtn.classList.remove("btn-outline");
          actionBtn.classList.add("btn-primary");
          actionBtn.textContent = "Sotib olish 🔓";
          actionBtn.style.animation = "pulse-glow 1.5s infinite";
        } else {
          actionBtn.style.animation = "none";
          actionBtn.textContent = `${cost} ⭐️ Ochildi`;
        }
      }
    });
  }

  // Bind Task Presets
  presetBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      presetBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const task = btn.getAttribute("data-task");
      initChat(task);
    });
  });

  // --- INTERACTIVE OCR SCANNER SIMULATOR ---
  ocrDropzone.addEventListener("click", () => {
    ocrFile.click();
  });

  ocrFile.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
      simulateOCRScan(e.target.files[0].name);
    }
  });

  // Drag and drop simulation
  ocrDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    ocrDropzone.style.borderColor = "var(--accent-teal)";
  });

  ocrDropzone.addEventListener("dragleave", () => {
    ocrDropzone.style.borderColor = "var(--border-light)";
  });

  ocrDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    ocrDropzone.style.borderColor = "var(--border-light)";
    if (e.dataTransfer.files.length > 0) {
      simulateOCRScan(e.dataTransfer.files[0].name);
    }
  });

  function simulateOCRScan(filename) {
    ocrScannerLine.style.display = "block";
    ocrStatusMsg.style.display = "block";
    ocrStatusMsg.textContent = "Skanerlanmoqda...";
    ocrDropzone.style.pointerEvents = "none";
    synth.playCorrect(); // Quick feedback sound

    setTimeout(() => {
      ocrScannerLine.style.display = "none";
      ocrStatusMsg.textContent = "Aniqlandi! 📄";
      synth.playSuccess();
      
      setTimeout(() => {
        ocrStatusMsg.style.display = "none";
        ocrDropzone.style.pointerEvents = "auto";
        
        // Show success simulation inside chat
        renderSystemMessage(`📷 OCR Rasm yuklandi: "${filename}"`);
        renderSystemMessage("🤖 Skanerlandi: 2-sinf matematika, 12-masala.");
        
        // Auto load task 1 in active workspace
        const task1Btn = document.querySelector('[data-task="task1"]');
        if (task1Btn) {
          task1Btn.click();
        }
      }, 1000);
    }, 2500);
  }

  // --- REAL-TIME SPEECH TO TEXT VOICE RECOGNITION ---
  let isRecording = false;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const hasSpeechRec = !!SpeechRecognition;
  let recognition = null;

  if (hasSpeechRec) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
  }

  function runVoiceSimulation() {
    isRecording = true;
    waveParticles.style.display = "flex";
    micIcon.style.opacity = "0";
    voiceStatusMsg.style.display = "block";
    voiceStatusMsg.textContent = "Ovoz eshitilmoqda (Simulyator)...";
    synth.playCorrect();

    setTimeout(() => {
      waveParticles.style.display = "none";
      micIcon.style.opacity = "1";
      voiceStatusMsg.textContent = "O'girilmoqda...";

      setTimeout(() => {
        voiceStatusMsg.style.display = "none";
        isRecording = false;

        let spokenText = "";
        if (currentTask === "task1" && currentState === "init") {
          spokenText = "Ahmadning jami olmalarini aniqlashdan";
        } else if (currentTask === "task1" && currentState === "step2") {
          spokenText = "Ayirish amalidan";
        } else {
          const activeState = dialogueData[currentTask][currentState];
          if (activeState && activeState.choices && activeState.choices.length > 0) {
            spokenText = activeState.choices[0].text;
          } else {
            spokenText = "Keling, masalani yechamiz!";
          }
        }

        processSpokenText(spokenText);
      }, 1000);
    }, 2500);
  }

  function processSpokenText(transcript) {
    if (chatLanguageMode === "en") {
      renderSystemMessage(`🎙️ You said: "${transcript}"`);
    } else {
      renderSystemMessage(`🎙️ Siz dedingiz: "${transcript}"`);
    }

    const cleanTranscript = transcript.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim();
    const activeState = dialogueData[currentTask][currentState];
    
    if (!activeState || !activeState.choices || activeState.choices.length === 0) {
      return;
    }

    let bestMatchChoice = null;
    let maxIntersection = 0;

    activeState.choices.forEach(choice => {
      const choiceTextUz = choice.text.toLowerCase().replace(/<[^>]*>/g, "").replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim();
      const englishText = translationDictionary[choice.text];
      const choiceTextEn = englishText ? englishText.toLowerCase().replace(/<[^>]*>/g, "").replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim() : "";

      const transcriptWords = cleanTranscript.split(/\s+/);
      
      // Uzbek matching
      let uzScore = 0;
      const uzWords = choiceTextUz.split(/\s+/);
      transcriptWords.forEach(word => {
        if (word.length > 2 && uzWords.some(cw => cw.includes(word) || word.includes(cw))) {
          uzScore++;
        }
      });

      // English matching
      let enScore = 0;
      if (choiceTextEn) {
        const enWords = choiceTextEn.split(/\s+/);
        transcriptWords.forEach(word => {
          if (word.length > 2 && enWords.some(cw => cw.includes(word) || word.includes(cw))) {
            enScore++;
          }
        });
      }

      let intersectionCount = Math.max(uzScore, enScore);

      // Custom Math synonyms / mappings weightings
      if (cleanTranscript.includes("ayir") || cleanTranscript.includes("minus") || cleanTranscript.includes("subtr") || cleanTranscript.includes("-")) {
        if (choiceTextUz.includes("ayir") || choiceTextUz.includes("-") || choiceTextEn.includes("subtr") || choiceTextEn.includes("-")) {
          intersectionCount += 3;
        }
      }
      if (cleanTranscript.includes("qush") || cleanTranscript.includes("qo'sh") || cleanTranscript.includes("plus") || cleanTranscript.includes("add") || cleanTranscript.includes("+")) {
        if (choiceTextUz.includes("qo'sh") || choiceTextUz.includes("+") || choiceTextEn.includes("add") || choiceTextEn.includes("plus") || choiceTextEn.includes("+")) {
          intersectionCount += 3;
        }
      }
      if (cleanTranscript.includes("bul") || cleanTranscript.includes("bo'l") || cleanTranscript.includes("divid") || cleanTranscript.includes("/")) {
        if (choiceTextUz.includes("bo'l") || choiceTextUz.includes("/") || choiceTextEn.includes("divid") || choiceTextEn.includes("/")) {
          intersectionCount += 3;
        }
      }
      if (cleanTranscript.includes("kopayt") || cleanTranscript.includes("ko'payt") || cleanTranscript.includes("multipl") || cleanTranscript.includes("karra") || cleanTranscript.includes("*") || cleanTranscript.includes("x")) {
        if (choiceTextUz.includes("ko'payt") || choiceTextUz.includes("karra") || choiceTextUz.includes("*") || choiceTextEn.includes("multipl") || choiceTextEn.includes("*")) {
          intersectionCount += 3;
        }
      }

      // Specific Socratic number matching
      if (cleanTranscript.includes("8") || cleanTranscript.includes("sakkiz") || cleanTranscript.includes("eight")) {
        if (choiceTextUz.includes("8") || choiceTextUz.includes("sakkiz") || choiceTextEn.includes("eight") || choiceTextEn.includes("8")) {
          intersectionCount += 5;
        }
      }
      if (cleanTranscript.includes("26") || cleanTranscript.includes("yigirma olti") || cleanTranscript.includes("twenty six")) {
        if (choiceTextUz.includes("26") || choiceTextUz.includes("yigirma olti") || choiceTextEn.includes("twenty-six") || choiceTextEn.includes("26")) {
          intersectionCount += 5;
        }
      }
      if (cleanTranscript.includes("9") || cleanTranscript.includes("to'qqiz") || cleanTranscript.includes("nine")) {
        if (choiceTextUz.includes("9") || choiceTextUz.includes("to'qqiz") || choiceTextEn.includes("nine") || choiceTextEn.includes("9")) {
          intersectionCount += 5;
        }
      }

      if (intersectionCount > maxIntersection) {
        maxIntersection = intersectionCount;
        bestMatchChoice = choice;
      }
    });

    if (bestMatchChoice && maxIntersection > 0) {
      synth.playCorrect();
      setTimeout(() => {
        handleChoiceSelect(bestMatchChoice);
      }, 500);
    } else {
      synth.playWrong();
      if (chatLanguageMode === "en") {
        renderSystemMessage("🎙️ Could not match your answer. Please say it clearly or click one of the options on screen.");
      } else {
        renderSystemMessage("🎙️ Javobingiz mos kelmadi. Iltimos variantlardan birini o'qib bering yoki bosing.");
      }
    }
  }

  function resetVoiceUI() {
    isRecording = false;
    waveParticles.style.display = "none";
    micIcon.style.opacity = "1";
    voiceStatusMsg.style.display = "none";
  }

  voiceBtn.addEventListener("click", () => {
    if (isRecording) {
      if (recognition) {
        recognition.stop();
      }
      resetVoiceUI();
      return;
    }

    if (!hasSpeechRec) {
      runVoiceSimulation();
      return;
    }

    isRecording = true;
    waveParticles.style.display = "flex";
    micIcon.style.opacity = "0";
    voiceStatusMsg.style.display = "block";
    voiceStatusMsg.textContent = "Sizni eshityapman...";
    synth.playCorrect();

    if (chatLanguageMode === "en") {
      recognition.lang = "en-US";
    } else {
      recognition.lang = "uz-UZ";
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      processSpokenText(transcript);
    };

    recognition.onerror = (event) => {
      console.warn("Speech recognition error:", event.error);
      
      // Automatic fallback if microphone is blocked or not allowed (e.g. file:// URL restriction in Chrome)
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        console.info("Speech recognition blocked by browser security (file:// protocol). Falling back to premium Socratic simulation.");
        resetVoiceUI();
        runVoiceSimulation();
      } else {
        synth.playWrong();
        if (chatLanguageMode === "en") {
          renderSystemMessage("🎙️ Mic error: Please try again or select manually.");
        } else {
          renderSystemMessage("🎙️ Mikrofon xatosi: Iltimos qaytadan urining yoki qo'lda tanlang.");
        }
        resetVoiceUI();
      }
    };

    recognition.onend = () => {
      resetVoiceUI();
    };

    recognition.start();
  });

  // --- 4. PARENTS DASHBOARD & TELEGRAM SIMULATOR METRIC UPDATES ---
  const dbDataSets = {
    weekly: {
      radarPoints: "100,28 159,80 147,164 65,146 27,76",
      radarDots: [
        { cx: 100, cy: 28 },
        { cx: 159, cy: 80 },
        { cx: 147, cy: 164 },
        { cx: 65, cy: 146 },
        { cx: 27, cy: 76 }
      ],
      barHeights: ["40%", "60%", "30%", "80%", "90%", "100%", "50%"],
      barValues: [4, 6, 3, 8, 9, 12, 5],
      solved: "47 ta",
      avgTime: "22 daq",
      leadText: "Jasurbek bu hafta **ayirish amali** va **mantiqiy taqqoslash** mavzularida sezilarli o‘sish ko‘rsatdi.",
      recText: "Jasurbekka darslardan so'ng 10-15 daqiqa davomida bo'lish masalalarini o'yin tarzida yechishni taklif qilamiz."
    },
    monthly: {
      radarPoints: "100,18 169,72 153,160 55,152 20,70",
      radarDots: [
        { cx: 100, cy: 18 },
        { cx: 169, cy: 72 },
        { cx: 153, cy: 160 },
        { cx: 55, cy: 152 },
        { cx: 20, cy: 70 }
      ],
      barHeights: ["60%", "70%", "50%", "90%", "85%", "95%", "65%"],
      barValues: [18, 22, 15, 28, 26, 30, 20],
      solved: "192 ta",
      avgTime: "28 daq",
      leadText: "Jasurbek bu oy davomida **arifmetika**, **geometriya** va **mantiqiy fikrlash** mavzularida barqaror o‘sishni ko‘rsatdi.",
      recText: "Jasurbekka geometriya va kombinatorik masalalar to'plamini tavsiya qilamiz. Bu uning mantiqiy fikrlashini yanada charxlaydi."
    }
  };

  const tgMessages = {
    weekly: `<b>📊 HAFTALIK BOG'LIQ PEDAGOGIK REPORT</b>\n\n<b>Jasurbek O'rinov</b> (2-"B" sinfi):\n\n• O'zlashtirish darajasi: <b>92%</b>\n• Jami masalalar: <b>47 ta</b>\n• Kognitiv rivojlanish: ayirish amali va mantiqiy masalalarda a'lo.\n\n⚠️ Tavsiya: bo'lish amali bo'yicha vizual o'yinli masalalarga e'tibor qarating.`,
    monthly: `<b>📅 OYLIK KOGNITIV MONITORING REPORT</b>\n\n<b>Jasurbek O'rinov</b> (2-"B" sinfi):\n\n• O'zlashtirish darajasi: <b>94%</b>\n• Jami masalalar: <b>192 ta</b>\n• O'rtacha dars vaqti: kuniga <b>28 daqiqa</b>\n• Mustaqil fikrlash koeffitsiyenti o'ta yuqori (89%).\n\n🤖 Tavsiya: unga geometriya va kombinatorik masalalar to'plamini tavsiya qilamiz.`
  };

  periodBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      periodBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const period = btn.getAttribute("data-period");
      updateDashboard(period);
      synth.playCorrect();
    });
  });

  function updateDashboard(period) {
    const data = dbDataSets[period];
    if (!data) return;

    radarArea.setAttribute("points", data.radarPoints);

    radarDots.forEach((dot, idx) => {
      if (data.radarDots[idx]) {
        dot.setAttribute("cx", data.radarDots[idx].cx);
        dot.setAttribute("cy", data.radarDots[idx].cy);
      }
    });

    data.barHeights.forEach((height, idx) => {
      const barFill = document.getElementById(`bar-d${idx + 1}`);
      if (barFill) {
        barFill.style.height = height;
        const valLabel = barFill.previousElementSibling;
        if (valLabel && data.barValues[idx]) {
          valLabel.textContent = data.barValues[idx];
        }
      }
    });

    totalSolvedNum.textContent = data.solved;
    averageTimeNum.textContent = data.avgTime;
    
    let formattedLead = data.leadText.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    reportLeadText.innerHTML = formattedLead;
    aiRecText.textContent = data.recText;

    // Dynamically update the Telegram Bot Mock preview bubbles
    updateTelegramMock(period);
  }

  function updateTelegramMock(period) {
    const time = new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
    tgChatBody.innerHTML = `
      <div class="tg-bubble incoming">
        <h6>Tushunib Yech AI Bot</h6>
        <p>${tgMessages[period]}</p>
        <span class="tg-time">${time}</span>
      </div>
    `;
  }

  // --- B2B SCHOOL DASHBOARD TOGGLE ---
  btnViewParent.addEventListener("click", () => {
    setViewMode("parent");
  });

  btnViewTeacher.addEventListener("click", () => {
    setViewMode("teacher");
  });

  function setViewMode(mode) {
    synth.playCorrect();
    if (mode === "parent") {
      btnViewParent.classList.add("active");
      btnViewTeacher.classList.remove("active");
      btnViewTeacher.classList.remove("highlight-pulse");
      
      parentViewContent.style.display = "block";
      teacherViewContent.style.display = "none";
      parentPeriodBox.style.display = "flex";
    } else {
      btnViewTeacher.classList.add("active");
      btnViewParent.classList.remove("active");
      
      parentViewContent.style.display = "none";
      teacherViewContent.style.display = "block";
      parentPeriodBox.style.display = "none";
    }
  }

  // --- MONETIZATION / PRICING TOGGLE ---
  pricingToggle.addEventListener("change", () => {
    synth.playCorrect();
    if (pricingToggle.checked) {
      // Maktablar (B2B) active
      schoolCard.classList.remove("dimmed");
      schoolCard.style.boxShadow = "var(--shadow-teal)";
      schoolCard.style.borderColor = "var(--accent-teal)";
      
      b2bLabel.classList.add("active");
      b2cLabel.classList.remove("active");
      
      // UX Touch
      btnViewTeacher.classList.add("highlight-pulse");
      
      setTimeout(() => {
        document.getElementById("dashboard").scrollIntoView({ behavior: "smooth" });
      }, 1000);
    } else {
      // Ota-onalar (B2C) active
      schoolCard.classList.add("dimmed");
      schoolCard.style.boxShadow = "none";
      schoolCard.style.borderColor = "var(--border-light)";
      
      b2cLabel.classList.add("active");
      b2bLabel.classList.remove("active");
      btnViewTeacher.classList.remove("highlight-pulse");
      setViewMode("parent"); // return to parent default
    }
  });

  // --- PRINTABLE PDF REPORT HANDLERS ---
  pdfReportBtn.addEventListener("click", () => {
    synth.playCorrect();
    
    // Set formatted date
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    certDate.textContent = today.toLocaleDateString('uz-UZ', options);

    // Open Printable Overlay Modal
    printReportModal.style.display = "flex";
  });

  btnClosePrintModal.addEventListener("click", () => {
    synth.playWrong();
    printReportModal.style.display = "none";
  });

  btnTriggerPrint.addEventListener("click", () => {
    synth.playSuccess();
    window.print(); // Invokes printer / browser print stylesheet
  });

  // Close modal when clicking outside certificate card
  printReportModal.addEventListener("click", (e) => {
    if (e.target === printReportModal) {
      printReportModal.style.display = "none";
    }
  });

  // --- PITCH DEMO FORM ---
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    synth.playCorrect();
    
    const submitBtn = contactForm.querySelector("button[type='submit']");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Yuborilmoqda...";
    submitBtn.disabled = true;

    setTimeout(() => {
      synth.playSuccess();
      contactForm.reset();
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      
      formSuccess.style.display = "block";
      setTimeout(() => {
        formSuccess.style.display = "none";
      }, 5000);
    }, 1500);
  });

  // B2B Teacher broadcast mock action
  const broadcastBtn = document.getElementById("broadcast-alert-btn");
  if (broadcastBtn) {
    broadcastBtn.addEventListener("click", () => {
      synth.playSuccess();
      alert("Pedagogik alertlar muvaffaqiyatli maktab ERP (Kundalik.com) tizimiga yuborildi! O'qituvchi va ota-onaga push-bildirishnoma ketdi. 📱");
    });
  }

  // --- 5. TEXTBOOK & BOOK SYSTEM LOGIC ---
  const textbookData = {
    math2: [
      {
        id: "book_math2_ex1",
        title: "12-mashq. Avtobus yo'lovchilari 🚌",
        desc: "Avtobusda 18 nafar yo'lovchi bor edi. Bekatda ulardan 6 tasi tushdi va 4 tasi mindi. Avtobusda nechta yo'lovchi qoldi?",
        dialogue: {
          init: {
            tutorMsg: "Salom! Men Tolibbekman. Matematika 2-sinf darsligidan 12-mashqni birgalikda yechamiz:\n\n**Avtobusda 18 nafar yo'lovchi bor edi. Bekatda ulardan 6 tasi tushdi va 4 tasi mindi. Avtobusda nechta yo'lovchi qoldi?**\n\nBirinchi bo'lib qaysi amalni bajaramiz?",
            choices: [
              { text: "Boshlang'ich yo'lovchilardan tushganlarni ayiramiz", correct: true, nextState: "step1", feedback: "To'ppa-to'g'ri! Tushganlarni ayirib olamiz." },
              { text: "Hammasini birdaniga qo'shib yuboramiz", correct: false, nextState: "wrong_all", feedback: "Yo'lovchilar tushgan bo'lsa kamayadi, mingan bo'lsa ko'payadi. Shoshilmaylik." }
            ]
          },
          wrong_all: {
            tutorMsg: "Yo'lovchilar avtobusdan tushganda ularning soni kamayadi, to'g'rimi? Demak, avval tushganlarni nima qilamiz?",
            choices: [
              { text: "Ayiramiz (18 - 6)", correct: true, nextState: "step1", feedback: "Ofarin! Barakalla." }
            ]
          },
          step1: {
            tutorMsg: "Barakalla! 18 dan 6 ni ayirsak nechchi qoladi? Bu bekatdan keyingi qolgan yo'lovchilar soni.",
            choices: [
              { text: "12 nafar yo'lovchi", correct: true, nextState: "step2", feedback: "Juda yaxshi! Demak 12 ta yo'lovchi qoldi." },
              { text: "10 nafar yo'lovchi", correct: false, nextState: "wrong_calc1", feedback: "Biroz shoshildingiz. 18 dan 6 ni qayta ayirib ko'ring." }
            ]
          },
          wrong_calc1: {
            tutorMsg: "O'ylab ko'ring: 8 dan 6 ni ayirsak 2 qoladi, demak 18 dan 6 ni ayirsak...",
            choices: [
              { text: "12 nafar yo'lovchi qoladi", correct: true, nextState: "step2", feedback: "To'g'ri!" }
            ]
          },
          step2: {
            tutorMsg: "Zo'r! Keyin avtobusga yana **4 nafar** yo'lovchi mindi. Endi yo'lovchilar ko'paydimi yoki kamaydi? Jami yo'lovchilarni qanday topamiz?",
            choices: [
              { text: "Qo'shish amali orqali (12 + 4)", correct: true, nextState: "final_calc", feedback: "Ajoyib! Minishgandan keyin ko'payadi, demak qo'shamiz." },
              { text: "Ayirish amali orqali (12 - 4)", correct: false, nextState: "wrong_op2", feedback: "Yo'lovchilar minsa avtobusdagilar soni ko'payadi, ayirish emas qo'shish kerak." }
            ]
          },
          wrong_op2: {
            tutorMsg: "Mingan yo'lovchilar sonini qo'shishimiz kerak. Matematik ifodamiz: 12 + 4. Buni hisoblang-chi?",
            choices: [
              { text: "12 + 4", correct: true, nextState: "final_calc", feedback: "To'g'ri!" }
            ]
          },
          final_calc: {
            tutorMsg: "Barakalla! Oxirgi qadam: **12 ga 4 ni qo'shsak necha bo'ladi?** 🚌",
            choices: [
              { text: "16 nafar yo'lovchi", correct: true, nextState: "success_state", feedback: "Ura! To'g'ri yechdingiz! Fikrlash sizga yordam berdi!" },
              { text: "15 nafar yo'lovchi", correct: false, nextState: "wrong_calc2", feedback: "Biroz kam aytib yubordingiz. Qayta qo'shing." }
            ]
          },
          wrong_calc2: {
            tutorMsg: "Keling, 12 dan 4 ta oldinga sanaymiz: 13, 14, 15... Keyingi son qaysi?",
            choices: [
              { text: "16 nafar yo'lovchi", correct: true, nextState: "success_state", feedback: "Juda to'g'ri!" }
            ]
          },
          success_state: {
            tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nMasala to'g'ri yechildi! Avtobusda jami **16 nafar yo'lovchi** qoldi (18 - 6 + 4 = 16).\n\nOfarin! Fikrlashda davom etamiz!",
            choices: []
          }
        }
      },
      {
        id: "book_math2_ex2",
        title: "24-mashq. Layloning gullari 🌹",
        desc: "Layloning 14 ta atirguli bor. Singlisida esa undan 6 ta ko'p atirgul bor. Singlisida nechta atirgul bor?",
        dialogue: {
          init: {
            tutorMsg: "Salom! Matematika 2-sinfdan 24-mashqni birgalikda fikrlab yechamiz:\n\n**Layloning 14 ta atirguli bor. Singlisida esa undan 6 ta ko'p atirgul bor. Singlisida nechta atirgul bor?**\n\nSinglisining gullari Laylonikidan ko'pmi yoki kam?",
            choices: [
              { text: "Ko'p (6 ta ko'p)", correct: true, nextState: "step1", feedback: "To'g'ri! Masala shartida 'ko'p' deyilgan." },
              { text: "Kam", correct: false, nextState: "wrong_more", feedback: "Qaytadan o'qiylik: 'undan 6 ta ko'p' deyilgan." }
            ]
          },
          wrong_more: {
            tutorMsg: "Atirgullar 6 ta ko'p bo'lsa, demak singlisining gullari Laylonikidan ko'proq bo'ladi. To'g'rimi?",
            choices: [
              { text: "Ha, ko'proq bo'ladi", correct: true, nextState: "step1", feedback: "Barakalla!" }
            ]
          },
          step1: {
            tutorMsg: "Singlisida gullar 6 ta ko'p bo'lsa, ularni topish uchun qaysi amaldan foydalanamiz?",
            choices: [
              { text: "Qo'shish amalidan (14 + 6)", correct: true, nextState: "final_calc", feedback: "Ofarin! 'Ko'p' bo'lsa qo'shamiz." },
              { text: "Ayirish amalidan (14 - 6)", correct: false, nextState: "wrong_op", feedback: "Ayirsak, son kichrayib qoladi-ku. Bizga esa 6 ta ko'p son kerak." }
            ]
          },
          wrong_op: {
            tutorMsg: "Ko'p bo'lgani sababli qo'shamiz: 14 + 6. Qani, buni hisoblang-chi?",
            choices: [
              { text: "20 ta atirgul (14 + 6)", correct: true, nextState: "success_state", feedback: "Ajoyib! To'g'ri yechdingiz!" }
            ]
          },
          final_calc: {
            tutorMsg: "Katta yutuq! 14 ga 6 ni qo'shsak necha bo'ladi? 🌹",
            choices: [
              { text: "20 ta atirgul", correct: true, nextState: "success_state", feedback: "Mukammal! To'g'ri yechim!" },
              { text: "18 ta atirgul", correct: false, nextState: "wrong_calc", feedback: "Biroz adashdingiz. 4 ga 6 ni qo'shsak 10 bo'ladi, 14 ga 6 qo'shilsa..." }
            ]
          },
          wrong_calc: {
            tutorMsg: "14 ga 6 ni qo'shganda, o'nliklar va birliklarni qo'shib hisoblang:",
            choices: [
              { text: "20 ta atirgul bo'ladi", correct: true, nextState: "success_state", feedback: "To'g'ri!" }
            ]
          },
          success_state: {
            tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nJuda to'g'ri yechim! Layloning singlisida **20 ta atirgul** bor (14 + 6 = 20).\n\nSiz haqiqiy bilmdonsiz! Keyingi masalaga o'tamizmi?",
            choices: []
          }
        }
      }
    ],
    math3: [
      {
        id: "book_math3_ex1",
        title: "15-mashq. Bog'bon va olma ko'chatlari 🌳",
        desc: "Bog'bon 32 tup olma ko'chatini 4 qatorga teng qilib ekdi. Har bir qatorga nechtadan ko'chat ekilgan?",
        dialogue: {
          init: {
            tutorMsg: "Salom! Matematika 3-sinf darsligidan 15-mashqni yechamiz:\n\n**Bog'bon 32 tup olma ko'chatini 4 qatorga teng qilib ekdi. Har bir qatorga nechtadan ko'chat ekilgan?**\n\nKo'chatlarni qatorlarga teng taqsimlash uchun qaysi amaldan foydalanamiz?",
            choices: [
              { text: "Bo'lish amalidan (:)", correct: true, nextState: "step1", feedback: "Ofarin! Teng bo'lish yoki taqsimlash uchun bo'lish amali qo'llaniladi." },
              { text: "Ko'paytirish amalidan (*)", correct: false, nextState: "wrong_action", feedback: "Ko'paytirsak son juda katta bo'lib ketadi-ku. Biz esa 32 tani 4 qatorga ajratishimiz kerak." }
            ]
          },
          wrong_action: {
            tutorMsg: "Taqsimlash yoki guruhlarga ajratish bo'lish amali orqali bajariladi, to'g'rimi? 32 ni 4 ga bo'lamiz.",
            choices: [
              { text: "Ha, 32 / 4", correct: true, nextState: "step1", feedback: "Barakalla!" }
            ]
          },
          step1: {
            tutorMsg: "Zo'r! Demak, ifodamiz: **32 / 4**. Endi ko'paytirish jadvalidan foydalanib 32 ni 4 ga bo'lsak necha chiqishini ayting-chi? 🌳",
            choices: [
              { text: "8 tadan ko'chat", correct: true, nextState: "success_state", feedback: "Ajoyib! To'g'ri topdingiz! Chunki 8 * 4 = 32!" },
              { text: "7 tadan ko'chat", correct: false, nextState: "wrong_calc", feedback: "Biroz adashdingiz. 7 * 4 nechchi bo'lardi?" }
            ]
          },
          wrong_calc: {
            tutorMsg: "Qayta o'ylab ko'ring: 4 ni nechaga ko'paytirsak 32 bo'ladi?",
            choices: [
              { text: "8 tadan ko'chat ekilgan", correct: true, nextState: "success_state", feedback: "To'g'ri topdingiz!" }
            ]
          },
          success_state: {
            tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nJuda chiroyli hisob-kitob! Har bir qatorga **8 tupdan** olma ko'chati ekilgan (32 / 4 = 8).\n\nSiz bilan faxrlanaman! Sokratik AI darslarda omad tilaydi!",
            choices: []
          }
        }
      }
    ],
    custom: [
      {
        id: "book_custom_ex1",
        title: "Siz yuklagan kitob: 1-masala 📖",
        desc: "Jamila 3 ta kitob sotib oldi. Har bir kitob 8000 so'm turadi. U jami qancha pul sarflagan?",
        dialogue: {
          init: {
            tutorMsg: "Salom! Yuklangan kitobingizdagi 1-masalani yechamiz:\n\n**Jamila 3 ta kitob sotib oldi. Har bir kitob 8000 so'm turadi. U jami qancha pul sarflagan?**\n\nJami pulni topish uchun qaysi amalni bajaramiz?",
            choices: [
              { text: "Ko'paytirish amalini (3 * 8000)", correct: true, nextState: "step1", feedback: "To'g'ri! Bir xil narxdagi kitoblardan bir nechtasini sotib olganda ko'paytiruvchi qo'llaniladi." },
              { text: "Qo'shish amalini (3 + 8000)", correct: false, nextState: "wrong_op", feedback: "Kitoblar soni va narxini to'g'ridan-to'g'ri qo'shib bo'lmaydi-ku." }
            ]
          },
          wrong_op: {
            tutorMsg: "Tasavvur qiling: 3 ta 8000 so'mlik bor, ya'ni 8000 + 8000 + 8000. Buni ko'paytirish shaklida qanday yozamiz?",
            choices: [
              { text: "3 * 8000", correct: true, nextState: "step1", feedback: "To'g'ri!" }
            ]
          },
          step1: {
            tutorMsg: "Barakalla! Endi hisob-kitob: **3 ni 8000 ga ko'paytirsak necha bo'ladi?** (Avval 3 ni 8 ga ko'paytirib, keyin nollarni yozing!) 💸",
            choices: [
              { text: "24 000 so'm", correct: true, nextState: "success_state", feedback: "Daho! To'ppa-to'g'ri! 3 * 8 = 24 va uchta nol qo'shilsa: 24 000 so'm." },
              { text: "18 000 so'm", correct: false, nextState: "wrong_calc", feedback: "Biroz adashdingiz. 3 karra 8 nechchi bo'lardi?" }
            ]
          },
          wrong_calc: {
            tutorMsg: "3 karra 8 = 24 bo'lsa, 3 karra 8000 necha bo'ladi?",
            choices: [
              { text: "24 000 so'm bo'ladi", correct: true, nextState: "success_state", feedback: "Ofarin!" }
            ]
          },
          success_state: {
            tutorMsg: "🎉 **MASALA YECHILDI!** 🎉\n\nJuda to'g'ri yechim! Jamila jami **24 000 so'm** pul sarflagan (3 * 8000 = 24 000).\n\nSiz ajoyib matematika yulduzisiz! Kitobingizdagi keyingi misollarni yuklashingiz va yechishingiz mumkin!",
            choices: []
          }
        }
      }
    ]
  };

  function renderBookExercises(bookKey) {
    bookExercisesList.innerHTML = "";
    const exercises = textbookData[bookKey] || [];
    
    if (exercises.length === 0) {
      bookExercisesList.innerHTML = `<p style="color:var(--text-muted);font-size:0.75rem;font-style:italic;padding:10px;">Misollar topilmadi.</p>`;
      return;
    }

    exercises.forEach(ex => {
      const item = document.createElement("button");
      item.classList.add("book-exercise-item");
      item.innerHTML = `
        <h4>${ex.title}</h4>
        <p>${ex.desc.substring(0, 75)}...</p>
      `;
      item.addEventListener("click", () => {
        loadExerciseIntoChat(ex);
      });
      bookExercisesList.appendChild(item);
    });
  }

  function loadExerciseIntoChat(exercise) {
    const taskId = exercise.id;
    // Register in dialogueData dynamically
    dialogueData[taskId] = exercise.dialogue;
    
    // Clear active preset buttons style
    presetBtns.forEach(btn => btn.classList.remove("active"));
    
    initChat(taskId);
    synth.playSuccess();
    
    // Announce out loud
    setTimeout(() => {
      speakText(exercise.dialogue.init.tutorMsg);
    }, 500);
  }

  let activeBookKey = "math2";

  textbookSelect.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "custom") {
      bookUploadInput.click();
    } else {
      activeBookKey = val;
      textbookScanOverlay.classList.add("active");
      textbookScanText.textContent = "Darslik yuklanmoqda...";
      synth.playCorrect();
      
      setTimeout(() => {
        textbookScanOverlay.classList.remove("active");
        renderBookExercises(val === "custom_loaded" ? "custom" : val);
        synth.playSuccess();
      }, 1200);
    }
  });

  bookUploadInput.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      textbookScanOverlay.classList.add("active");
      textbookScanText.textContent = "PDF kitob yuklanmoqda...";
      synth.playCorrect();

      setTimeout(() => {
        textbookScanText.textContent = "OCR tahlil qilinmoqda...";
        synth.playCorrect();
        
        setTimeout(() => {
          textbookScanOverlay.classList.remove("active");
          synth.playSuccess();
          
          renderBookExercises("custom");
          
          // Create/update a dynamic option to indicate the loaded book
          let loadedOption = textbookSelect.querySelector('option[value="custom_loaded"]');
          if (!loadedOption) {
            loadedOption = document.createElement("option");
            loadedOption.value = "custom_loaded";
            textbookSelect.insertBefore(loadedOption, textbookSelect.lastElementChild);
          }
          const shortName = file.name.length > 18 ? file.name.substring(0, 15) + "..." : file.name;
          loadedOption.textContent = `📖 Yuklandi: ${shortName}`;
          textbookSelect.value = "custom_loaded";
          activeBookKey = "custom_loaded";
          
          // Clear input file value so selecting same file triggers event again
          bookUploadInput.value = "";
          
          if (textbookData.custom && textbookData.custom.length > 0) {
            loadExerciseIntoChat(textbookData.custom[0]);
          }
        }, 1800);
      }, 1500);
    } else {
      // Restore previous state if cancelled
      const loadedOption = textbookSelect.querySelector('option[value="custom_loaded"]');
      if (loadedOption && activeBookKey === "custom_loaded") {
        textbookSelect.value = "custom_loaded";
      } else {
        textbookSelect.value = activeBookKey;
      }
    }
  });

  // Pre-load default book on startup
  renderBookExercises("math2");

  // --- INITIALIZE SYSTEM ON LOAD ---
  initChat("task1");
  updateDashboard("weekly"); // Pre-load weekly dashboard metrics
  
  // Dynamic roadmap activation on click
  const roadmapItems = document.querySelectorAll(".timeline-item");
  roadmapItems.forEach(item => {
    item.addEventListener("click", () => {
      synth.playCorrect();
      roadmapItems.forEach(i => i.classList.remove("active"));
      item.classList.add("active");
    });
  });
});
