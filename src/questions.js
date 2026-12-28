// The dice game. Each face of the die is one lesson (`topic` = its place in the lesson list, from 0)
// with five questions. `ok` is the right answer: 0 = first, 1 = second, 2 = third.
export const ROUND = 10
export const FACES = [
  { topic: 1, items: [
    { ok: 1, si: ['ව්‍යාපාරයක අභ්‍යන්තර පරිසරයට අයත් වන්නේ කුමක්ද?', 'තරගකරුවන්', 'සේවකයන්', 'උද්ධමනය'], en: ['Which of these belongs to a business\'s internal environment?', 'Competitors', 'Employees', 'Inflation'] },
    { ok: 2, si: ['සාර්ව පරිසරයට අයත් වන්නේ කුමක්ද?', 'පාරිභෝගිකයන්', 'සැපයුම්කරුවන්', 'තාක්ෂණික පරිසරය'], en: ['Which of these is part of the macro environment?', 'Customers', 'Suppliers', 'The technological environment'] },
    { ok: 0, si: ['උද්ධමනය අයත් වන්නේ කුමන පරිසරයටද?', 'ආර්ථික පරිසරයට', 'නීතිමය පරිසරයට', 'සංස්කෘතික පරිසරයට'], en: ['Which environment does inflation belong to?', 'Economic', 'Legal', 'Cultural'] },
    { ok: 1, si: ['ව්‍යාපාරයක කාර්ය පරිසරයට අයත් වන්නේ කවුරුන්ද, කුමක්ද?', 'විනිමය අනුපාතය', 'පාරිභෝගිකයන්', 'දේශගුණය'], en: ['Which of these belongs to a business\'s task environment?', 'The exchange rate', 'Customers', 'The climate'] },
    { ok: 1, si: ['SWOT විශ්ලේෂණයේ අවස්ථා සහ තර්ජන පැමිණෙන්නේ කොහෙන්ද?', 'අභ්‍යන්තර පරිසරයෙන්', 'බාහිර පරිසරයෙන්', 'මූල්‍ය වාර්තාවලින්'], en: ['In a SWOT analysis, where do opportunities and threats come from?', 'The internal environment', 'The external environment', 'The financial reports'] },
  ] },
  { topic: 2, items: [
    { ok: 0, si: ['තනි පුද්ගල ව්‍යාපාරයක හිමිකරුගේ වගකීම කුමක්ද?', 'අසීමිත වගකීම', 'සීමිත වගකීම', 'වගකීමක් නැත'], en: ['What is the owner\'s liability in a sole proprietorship?', 'Unlimited liability', 'Limited liability', 'No liability'] },
    { ok: 0, si: ['ගිවිසුමක් නැති විට හවුල් ව්‍යාපාරයක ලාභ අලාභ බෙදෙන්නේ කෙසේද?', 'සමානව', 'ප්‍රාග්ධන අනුපාතයට', 'වයස අනුව'], en: ['With no agreement, how do partners share profits and losses?', 'Equally', 'In the ratio of capital', 'By age'] },
    { ok: 1, si: ['සීමිත සමාගමක කොටස්හිමියන්ගේ වගකීම කුමක්ද?', 'අසීමිතයි', 'සීමිතයි', 'රජය භාරගනියි'], en: ['What is the liability of shareholders in a limited company?', 'Unlimited', 'Limited', 'The state takes it on'] },
    { ok: 1, si: ['සමාගමක් කොටස්හිමියන්ට බෙදා දෙන ලාභය හඳුන්වන්නේ කෙසේද?', 'පොලිය', 'ලාභාංශ', 'කුලිය'], en: ['What do we call the profit a company pays out to shareholders?', 'Interest', 'Dividends', 'Rent'] },
    { ok: 2, si: ['සමුපකාර සමිතියක ප්‍රධාන අරමුණ කුමක්ද?', 'උපරිම ලාභ ලැබීම', 'බදු එකතු කිරීම', 'සාමාජිකයන්ගේ සුබසාධනය'], en: ['What is the main aim of a co-operative society?', 'The highest profit', 'Collecting taxes', 'The welfare of its members'] },
  ] },
  { topic: 5, items: [
    { ok: 2, si: ['මුදල්වල කාර්යයක් වන්නේ කුමක්ද?', 'නිෂ්පාදන සාධකයක් වීම', 'රැකියා සැපයීම', 'හුවමාරු මාධ්‍යයක් වීම'], en: ['Which of these is a function of money?', 'Being a factor of production', 'Providing jobs', 'Being a medium of exchange'] },
    { ok: 1, si: ['ශ්‍රී ලංකා මහ බැංකුවේ කාර්යයක් වන්නේ කුමක්ද?', 'මහජන තැන්පතු භාරගැනීම', 'මුදල් නෝට්ටු සහ කාසි නිකුත් කිරීම', 'භාණ්ඩ අලෙවිය'], en: ['Which is a function of the Central Bank of Sri Lanka?', 'Taking deposits from the public', 'Issuing notes and coins', 'Selling goods'] },
    { ok: 0, si: ['චෙක්පත් ලිවිය හැක්කේ කුමන ගිණුමකින්ද?', 'ජංගම ගිණුමකින්', 'ස්ථාවර තැන්පතුවකින්', 'ළමා ඉතුරුම් ගිණුමකින්'], en: ['Which account lets you write cheques?', 'A current account', 'A fixed deposit', 'A children\'s savings account'] },
    { ok: 2, si: ['රේඛනය කළ චෙක්පතකින් මුදල් ලබාගන්නේ කෙසේද?', 'කවුන්ටරයෙන් අතටම', 'තැපෑලෙන්', 'බැංකු ගිණුමකට බැර කිරීමෙන්'], en: ['How is a crossed cheque paid?', 'In cash over the counter', 'By post', 'Into a bank account'] },
    { ok: 1, si: ['ගෙවන විටම ඔබේම ගිණුමෙන් මුදල් අඩු වන්නේ කුමන කාඩ්පතෙන්ද?', 'ණය කාඩ්පත', 'හර කාඩ්පත', 'හැඳුනුම්පත'], en: ['Which card takes the money from your own account as you pay?', 'Credit card', 'Debit card', 'Identity card'] },
  ] },
  { topic: 6, items: [
    { ok: 0, si: ['රක්ෂණයක මූලික අරමුණ කුමක්ද?', 'සිදු වූ අලාභය පියවීම', 'ලාභ ඉපැයීම', 'බදු අඩු කිරීම'], en: ['What is the basic purpose of insurance?', 'To make good a loss', 'To earn a profit', 'To reduce tax'] },
    { ok: 1, si: ['රක්ෂිතයා රක්ෂණ සමාගමට ගෙවන මුදල කුමක්ද?', 'පොලිය', 'වාරිකය', 'ලාභාංශය'], en: ['What does the insured person pay the insurance company?', 'Interest', 'A premium', 'A dividend'] },
    { ok: 0, si: ['වැදගත් සියලු තොරතුරු හෙළි කළ යුතු යැයි කියන මූලධර්මය කුමක්ද?', 'උපරිම සද්භාවය', 'හානිපූර්ණය', 'දායකත්වය'], en: ['Which principle says all important facts must be disclosed?', 'Utmost good faith', 'Indemnity', 'Contribution'] },
    { ok: 2, si: ['රක්ෂණ ගිවිසුම ඇතුළත් ලේඛනය කුමක්ද?', 'චෙක්පත', 'ඉන්වොයිසිය', 'රක්ෂණ ඔප්පුව'], en: ['Which document contains the insurance contract?', 'The cheque', 'The invoice', 'The insurance policy'] },
    { ok: 0, si: ['නිවසක් ගැන රක්ෂණීය අයිතියක් ඇත්තේ කාටද?', 'නිවසේ හිමිකරුට', 'අසල්වැසියාට', 'හිමිකරුගේ මිතුරාට'], en: ['Who has an insurable interest in a house?', 'Its owner', 'The neighbour', 'The owner\'s friend'] },
  ] },
  { topic: 8, items: [
    { ok: 1, si: ['කළමනාකරණ ක්‍රියාවලියේ පළමු කාර්යය කුමක්ද?', 'පාලනය', 'සැලසුම්කරණය', 'මෙහෙයවීම'], en: ['Which function comes first in the management process?', 'Controlling', 'Planning', 'Leading'] },
    { ok: 2, si: ['සැලසුම සහ සැබෑ ප්‍රතිඵල සසඳා බලන්නේ කුමන කාර්යයේදීද?', 'සැලසුම්කරණය', 'සංවිධානය', 'පාලනය'], en: ['Which function compares actual results with the plan?', 'Planning', 'Organising', 'Controlling'] },
    { ok: 1, si: ['කාර්යයන් බෙදා වගකීම් පවරන්නේ කුමන කාර්යයේදීද?', 'පාලනය', 'සංවිධානය', 'සැලසුම්කරණය'], en: ['Which function divides the work and assigns responsibility?', 'Controlling', 'Organising', 'Planning'] },
    { ok: 1, si: ['අවම සම්පත්වලින් උපරිම නිමැවුමක් ලබාගැනීම කුමක්ද?', 'සඵලතාව', 'කාර්යක්ෂමතාව', 'අභිප්‍රේරණය'], en: ['Getting the most output from the fewest resources is called what?', 'Effectiveness', 'Efficiency', 'Motivation'] },
    { ok: 0, si: ['විද්‍යාත්මක කළමනාකරණයේ පියා ලෙස හැඳින්වෙන්නේ කවුද?', 'F. W. Taylor', 'Henri Fayol', 'Abraham Maslow'], en: ['Who is known as the father of scientific management?', 'F. W. Taylor', 'Henri Fayol', 'Abraham Maslow'] },
  ] },
  { topic: 10, items: [
    { ok: 2, si: ['අලෙවි මිශ්‍රයේ 4P වලට අයත් නොවන්නේ කුමක්ද?', 'Price', 'Place', 'Profit'], en: ['Which of these is not one of the 4Ps of marketing?', 'Price', 'Place', 'Profit'] },
    { ok: 0, si: ['සමාන අවශ්‍යතා ඇති කණ්ඩායම්වලට වෙළඳපොළ බෙදීම කුමක්ද?', 'වෙළඳපොළ ඛණ්ඩනය', 'වෙළඳ ප්‍රචාරණය', 'මිල නියම කිරීම'], en: ['Dividing a market into groups with similar needs is called what?', 'Market segmentation', 'Advertising', 'Pricing'] },
    { ok: 1, si: ['වෙළඳ දැන්වීම් අයත් වන්නේ කුමන P එකටද?', 'Price', 'Promotion', 'Place'], en: ['Which P does advertising belong to?', 'Price', 'Promotion', 'Place'] },
    { ok: 2, si: ['වෙළඳපොළ කොටසක් දිනාගන්න අඩු මිලකින් පටන් ගැනීම කුමක්ද?', 'පිරිවැය මත මිලකරණය', 'ඉහළ මිලෙන් ආරම්භ කිරීම', 'වෙළඳපොළ විනිවිද යාමේ මිලකරණය'], en: ['Starting with a low price to win market share is called what?', 'Cost-plus pricing', 'Price skimming', 'Penetration pricing'] },
    { ok: 2, si: ['භාණ්ඩ ජීවන චක්‍රයේ අවසාන අදියර කුමක්ද?', 'හඳුන්වාදීම', 'වර්ධනය', 'පරිහානිය'], en: ['What is the last stage of the product life cycle?', 'Introduction', 'Growth', 'Decline'] },
  ] },
]
