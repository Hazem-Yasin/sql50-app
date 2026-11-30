export const problemExplanations: Record<number, { en: string; ar: string }> = {
  1757: {
    en: "Return the IDs of products that are both low-fat and recyclable. Having just one of those qualities is not enough.",
    ar: "هات أرقام المنتجات اللي دهونها قليلة وقابلة لإعادة التدوير. لو المنتج فيه صفة واحدة بس من الاتنين، ما يطلعش في النتيجة.",
  },
  584: {
    en: "Return the names of customers who were not referred by customer 2. Include customers who had no referrer at all.",
    ar: "هات أسامي العملاء اللي العميل رقم 2 ما رشّحهمش. لو مفيش حد رشّح العميل أصلاً، اسمه يطلع برضه.",
  },
  595: {
    en: "Show the name, population, and area of each country with an area of at least 3 million square kilometers or a population of at least 25 million. Either threshold is enough, and equality counts.",
    ar: "هات اسم البلد وعدد سكانها ومساحتها لو مساحتها 3 مليون كيلومتر مربع أو أكتر، أو عدد سكانها 25 مليون أو أكتر. شرط واحد كفاية، واللي على الحد بالظبط بيتحسب.",
  },
  1148: {
    en: "List the IDs of authors who viewed at least one of their own articles. Show each author once, from smallest ID to largest, even if their views are recorded more than once.",
    ar: "هات أرقام الكتّاب اللي شافوا مقال واحد على الأقل من مقالاتهم. كل كاتب يطلع مرة واحدة حتى لو المشاهدة اتسجلت أكتر من مرة، ورتّب الأرقام من الأصغر للأكبر.",
  },
  1683: {
    en: "Return the IDs of tweets whose text is longer than 15 characters. A tweet with exactly 15 characters is valid and should not appear.",
    ar: "هات أرقام التغريدات اللي نصها أطول من 15 حرف. لو التغريدة طولها 15 حرف بالظبط، تبقى صالحة وما تطلعش في النتيجة.",
  },

  1378: {
    en: "Show each employee's name and assigned unique ID. Keep employees who were never assigned a unique ID, with a null value in its place.",
    ar: "هات اسم كل موظف والرقم المميّز المخصص له. لو ملوش رقم مميّز، اسمه يطلع برضه وقيمة الرقم تبقى null.",
  },
  1068: {
    en: "For every sale, show the product name, sale year, and price per unit. Keep separate sales as separate rows; products with no sales do not appear.",
    ar: "لكل عملية بيع، هات اسم المنتج وسنة البيع وسعر الوحدة. كل عملية بيع ليها سطر لوحدها، والمنتج اللي ما اتباعش ما يطلعش.",
  },
  1581: {
    en: "List each customer who made at least one visit with no transactions, along with the number of those visits. A purchase on another visit does not disqualify the customer.",
    ar: "هات رقم كل عميل عنده زيارة واحدة على الأقل من غير أي معاملة، وعدد زياراته اللي كانت من غير معاملات. لو اشترى في زيارة تانية، ده ما يمنعش إن الزيارة اللي من غير شراء تتحسب.",
  },
  197: {
    en: "Return the IDs of weather records warmer than the previous calendar day. Ties do not count, and a day with no record for yesterday cannot qualify.",
    ar: "هات أرقام سجلات الأيام اللي حرارتها كانت أعلى من اليوم اللي قبلها على طول. لو الحرارة زي ما هي، أو مفيش سجل لليوم اللي قبلها، اليوم ده ما يتحسبش.",
  },
  1661: {
    en: "Report each machine's average process duration, rounded to three decimal places. A duration is the time from start to finish for that process on that machine, even if another machine uses the same process ID.",
    ar: "هات رقم كل ماكينة ومتوسط مدة العمليات عليها، مقرّب لـ3 خانات عشرية. مدة العملية هي الوقت من بدايتها لنهايتها على نفس الماكينة، حتى لو نفس رقم العملية موجود على ماكينة تانية.",
  },
  577: {
    en: "Show the name and bonus of each employee whose bonus is below 1,000. Include employees with no bonus record and show null for their bonus; exactly 1,000 does not qualify.",
    ar: "هات اسم الموظف ومكافأته لو أقل من 1,000. اللي ملوش مكافأة مسجّلة يطلع برضه وقيمة المكافأة تبقى null، لكن اللي مكافأته 1,000 بالظبط ما يطلعش.",
  },
  1280: {
    en: "Show each student's ID and name, every subject, and how many exams the student attended in that subject. Count repeat attendances and show zero where there were none. Sort by student ID, then subject name, both ascending.",
    ar: "هات رقم واسم كل طالب، ولكل مادة بيّن حضر امتحانها كام مرة. لو حضر أكتر من مرة، كل مرة تتحسب، ولو ما حضرش خالص اكتب صفر. رتّب برقم الطالب من الأصغر للأكبر، وبعده باسم المادة أبجديًا.",
  },
  570: {
    en: "Return the names of managers with at least five direct reports, even if those employees work in different departments. Employees further down the reporting chain do not count.",
    ar: "هات أسامي المديرين اللي تحت كل واحد فيهم 5 موظفين أو أكتر بشكل مباشر، حتى لو الموظفين في أقسام مختلفة. اللي بيتبعوا المدير بشكل غير مباشر ما يتحسبوش.",
  },
  1934: {
    en: "For every signed-up user, show the share of their confirmation requests that were confirmed, rounded to two decimal places. Timed-out requests still count toward the total. A user with no requests has a rate of zero.",
    ar: "لكل مستخدم سجّل، هات رقمه ونسبة الطلبات اللي اتأكّدت من إجمالي طلبات التأكيد بتاعته، على شكل كسر عشري مقرّب لخانتين. الطلبات اللي مهلتها خلصت داخلة في الإجمالي، ولو مفيش طلبات خالص فالنسبة صفر.",
  },

  620: {
    en: "Show all details for movies with an odd ID whose description is not exactly 'boring'. Put the highest-rated movies first.",
    ar: "هات كل بيانات الأفلام اللي رقمها فردي ووصفها مش كلمة 'boring' بالظبط. رتّب الأفلام من أعلى تقييم لأقل تقييم.",
  },
  1251: {
    en: "Show each product's average price per unit sold, rounded to two decimal places. Each unit counts at the price in effect on its purchase date, including either endpoint of a price period. A product with no units sold gets zero.",
    ar: "هات متوسط سعر الوحدة المباعة لكل منتج، مقرّب لخانتين عشريتين. كل وحدة تتحسب بالسعر الساري يوم شرائها، وأول وآخر يوم في فترة السعر داخلين فيها. لو مفيش أي وحدة اتباعت، المتوسط صفر.",
  },
  1075: {
    en: "Show each project ID and the average years of experience of its assigned employees, rounded to two decimal places. An employee assigned to multiple projects counts toward each of those projects.",
    ar: "هات رقم كل مشروع ومتوسط سنين خبرة الموظفين اللي شغالين عليه، مقرّب لخانتين عشريتين. لو موظف شغال على أكتر من مشروع، خبرته تتحسب في كل مشروع منهم.",
  },
  1633: {
    en: "For each contest ID, show the percentage of all users who registered for it. Users who never entered a contest still count in the total user base. Round to two decimal places and sort by highest percentage, then smallest contest ID.",
    ar: "لكل مسابقة، هات رقمها وكام في المية من كل المستخدمين سجّلوا فيها. إجمالي المستخدمين يشمل حتى اللي ما سجّلوش في أي مسابقة. قرّب لخانتين عشريتين ورتّب من أعلى نسبة لأقل نسبة، ولو النسب متساوية قدّم رقم المسابقة الأصغر.",
  },
  1211: {
    en: "For each query name, report quality (the average of the rating-to-position ratios for its results) and the percentage of results rated below 3. Repeated rows count. Round both to two decimal places, with halfway values rounded up.",
    ar: "لكل اسم استعلام، هات الجودة (متوسط ناتج قسمة التقييم على الترتيب لكل نتيجة)، وكام في المية من نتايجه تقييمها أقل من 3. السطور المتكررة بتتحسب. قرّب الرقمين لخانتين عشريتين، ولو القيمة في النص بالظبط قرّبها لفوق.",
  },
  1193: {
    en: "For each country and calendar month with transactions, show the count and total amount of all transactions, and the count and total amount of approved ones. Display the month as YYYY-MM. If none were approved, both approved figures are zero.",
    ar: "لكل بلد وشهر حصلت فيه معاملات، هات عدد المعاملات وإجمالي مبالغها، وكمان عدد المعاملات اللي اتوافق عليها وإجمالي مبالغها لوحدها. اعرض الشهر بصيغة YYYY-MM، ولو مفيش معاملات اتوافق عليها فالعدد والمبلغ بتوعها صفر.",
  },
  1174: {
    en: "Report what percentage of customers' first orders were immediate, rounded to two decimal places. Only the earliest order by order date counts for each customer. It is immediate if the requested delivery date is the same day.",
    ar: "هات كام في المية من أول طلبات العملاء كانت فورية، مقرّبة لخانتين عشريتين. لكل عميل، اللي بيتحسب هو أقدم طلب بتاريخ الطلب. الطلب فوري لو العميل طلب التوصيل في نفس اليوم.",
  },
  550: {
    en: "Report the fraction of all players who logged in on the calendar day right after their first login, rounded to two decimal places. A later return does not qualify, and a login counts even if no games were played.",
    ar: "من كل اللاعبين، هات نسبة اللي سجّلوا دخول تاني يوم على طول بعد أول تسجيل دخول، على شكل كسر عشري مقرّب لخانتين. اللي ما رجعوش غير بعد اليوم ده ما يتحسبوش، وتسجيل الدخول بيتحسب حتى لو ما لعبوش ولا لعبة.",
  },

  2356: {
    en: "Show each teacher's ID and the number of different subjects they teach. The same subject counts once for that teacher, even if they teach it in several departments.",
    ar: "هات رقم كل مدرّس وعدد المواد المختلفة اللي بيدرّسها. المادة الواحدة تتحسب له مرة واحدة حتى لو بيدرّسها في أكتر من قسم.",
  },
  1141: {
    en: "Report the number of active users per day from June 28 through July 27, 2019, including both dates. Any activity qualifies, but count each user only once per day and omit days with no activity.",
    ar: "هات عدد المستخدمين النشطين في كل يوم من 28 يونيو لحد 27 يوليو 2019، واليومين داخلين في الفترة. أي نشاط بيتحسب، بس كل مستخدم يتحسب مرة واحدة في اليوم، واليوم اللي مفيهوش نشاط ما يطلعش.",
  },
  1070: {
    en: "For each product, return every sale from the first year that product was sold. Show the product ID, first year, quantity, and price per unit for each sale. If several sales happened that year, keep them all as separate rows.",
    ar: "لكل منتج، هات كل عمليات البيع اللي حصلت في أول سنة اتباع فيها. لكل عملية بيع اعرض رقم المنتج وأول سنة والكمية وسعر الوحدة. لو فيه أكتر من عملية بيع في السنة دي، كل واحدة تطلع في سطر لوحدها.",
  },
  596: {
    en: "List the names of classes with at least five enrolled students. A class with exactly five students qualifies.",
    ar: "هات أسامي الكورسات اللي متسجّل فيها 5 طلاب أو أكتر. الكورس اللي فيه 5 طلاب بالظبط يطلع برضه.",
  },
  1729: {
    en: "For each user with followers, report their ID and how many people follow them, not how many people they follow. Sort by user ID, smallest first.",
    ar: "لكل مستخدم عنده متابعين، هات رقمه وعدد الناس اللي بتتابعه، مش عدد الناس اللي هو بيتابعهم. رتّب النتيجة برقم المستخدم من الأصغر للأكبر.",
  },
  619: {
    en: "Return the largest number that appears exactly once. If no number appears exactly once, still return one row, with a null value.",
    ar: "هات أكبر رقم ظهر مرة واحدة بس. لو مفيش أي رقم ظهر مرة واحدة، رجّع سطر واحد برضه بس بقيمة null.",
  },
  1045: {
    en: "List the IDs of customers who bought every product in the catalog at least once. Buying the same product more than once does not make up for a missing product.",
    ar: "هات أرقام العملاء اللي اشتروا كل منتج في الكتالوج مرة واحدة على الأقل. لو العميل اشترى نفس المنتج كذا مرة، ده ما يعوّضش أي منتج تاني لسه ما اشتراهوش.",
  },

  1731: {
    en: "Show the ID and name of each employee with at least one direct report, along with the count and average age of their direct reports. Round the age to the nearest whole number. Sort by employee ID, smallest first.",
    ar: "هات رقم واسم كل موظف بيتبعه موظف واحد على الأقل بشكل مباشر، ومعاهم عدد الموظفين اللي بيتبعوه مباشرة ومتوسط أعمارهم لأقرب رقم صحيح. رتّب برقم الموظف من الأصغر للأكبر.",
  },
  1789: {
    en: "Show each employee's ID and primary department ID. If they belong to only one department, it counts as their primary one even if it is not marked that way.",
    ar: "هات رقم كل موظف ورقم قسمه الأساسي. لو الموظف تابع لقسم واحد بس، يبقى ده قسمه الأساسي حتى لو مش مسجّل على إنه أساسي.",
  },
  610: {
    en: "For each set of three side lengths, return the lengths and say 'Yes' if they can form a triangle or 'No' if not. If two sides add up to exactly the third, that is not a triangle.",
    ar: "لكل 3 أطوال، اعرض الأطوال واكتب 'Yes' لو ينفع يعملوا مثلث أو 'No' لو ما ينفعش. لو مجموع طول ضلعين بيساوي طول الضلع التالت بالظبط، ده مش مثلث.",
  },
  180: {
    en: "List the numbers that appear in at least three logs with consecutive IDs. Show each qualifying number only once, even if it has a longer run or several separate runs.",
    ar: "هات الأرقام اللي ظهرت في 3 سجلات أو أكتر أرقامها ورا بعض. كل رقم يطلع مرة واحدة بس، حتى لو ظهر في سلسلة أطول أو في أكتر من سلسلة.",
  },
  1164: {
    en: "Show each product's ID and its price on August 16, 2019. A change on that date is already in effect. If its price had not changed by then, show the starting price of 10.",
    ar: "هات رقم كل منتج وسعره يوم 16 أغسطس 2019. أي تغيير حصل في نفس اليوم ده بيتحسب، ولو سعر المنتج ما كانش اتغيّر لحد اليوم ده، سعره لسه 10.",
  },
  1204: {
    en: "Return the name of the last person who can board the bus in queue order. A total weight of exactly 1,000 kg is allowed. Once the next person would exceed the limit, nobody behind them can skip ahead.",
    ar: "هات اسم آخر واحد يقدر يركب الأتوبيس بترتيب الطابور. لو الوزن الكلي وصل 1,000 كيلو بالظبط، ينفع يركب. لو اللي عليه الدور هيعدّي الحد، محدش وراه ينفع يعدّيه ويركب مكانه.",
  },
  1907: {
    en: "Count accounts in all three income bands: 'Low Salary' below 20,000, 'Average Salary' from 20,000 through 50,000 inclusive, and 'High Salary' above 50,000. Show zero for any band with no accounts.",
    ar: "هات عدد الحسابات في التلات فئات: 'Low Salary' أقل من 20,000، و'Average Salary' من 20,000 لحد 50,000 والرقمين داخلين في الفئة، و'High Salary' أكتر من 50,000. لو فئة مفيهاش حسابات، اعرضها بعدد صفر.",
  },

  1978: {
    en: "List the IDs of employees who earn less than 30,000 and whose listed manager is no longer in the employee records. Employees with no assigned manager do not qualify. Sort by employee ID, smallest first.",
    ar: "هات أرقام الموظفين اللي مرتبهم أقل من 30,000 والمدير المسجّل ليهم مش موجود في سجلات الموظفين دلوقتي. اللي ملوش مدير أصلاً ما يطلعش. رتّب أرقام الموظفين من الأصغر للأكبر.",
  },
  626: {
    en: "Swap the students in each pair of seats: 1 with 2, 3 with 4, and so on. If there is an unpaired seat at the end, its student stays put. Show the seat number and student name in ascending seat order.",
    ar: "بدّل أماكن الطلبة في كل زوج كراسي: 1 مع 2، و3 مع 4، وهكذا. لو آخر كرسي مالوش زوج، الطالب اللي عليه يفضل مكانه. اعرض رقم الكرسي واسم الطالب، ورتّب من أصغر رقم كرسي لأكبره.",
  },
  1341: {
    en: "Return two rows in one column: first the name of the user who rated the most movies overall, then the title of the movie with the highest average rating in February 2020. For either tie, use the name or title that comes first alphabetically.",
    ar: "اعرض سطرين في عمود واحد: الأول اسم المستخدم اللي قيّم أكبر عدد من الأفلام في كل الفترة، والتاني اسم الفيلم اللي متوسط تقييمه كان الأعلى في فبراير 2020. لو حصل تعادل في أي واحدة، اختار الاسم اللي ييجي الأول أبجديًا.",
  },
  1321: {
    en: "For each date with a full seven-day period ending on that date, show the total spent and the average daily spend, rounded to two decimal places. Include all spending on each day, even with multiple visits. Sort by date, earliest first.",
    ar: "لكل يوم عنده فترة كاملة من 7 أيام بتنتهي فيه، هات إجمالي اللي اتصرف فيها ومتوسط الصرف في اليوم مقرّب لخانتين عشريتين. كل المبالغ اللي اتدفعت في اليوم بتتحسب حتى لو فيه أكتر من زيارة. رتّب التواريخ من الأقدم للأحدث.",
  },
  602: {
    en: "Return the ID of the person with the most friends and their friend count. An accepted request makes both people friends, regardless of who sent it. The top spot is guaranteed not to be tied.",
    ar: "هات رقم الشخص اللي عنده أكبر عدد أصحاب، وعدد أصحابه. طلب الصداقة المقبول بيتحسب للطرفين، بغض النظر عن مين اللي بعته. مفيش تعادل على المركز الأول.",
  },
  585: {
    en: "Report the total 2016 investment value for policyholders who share their 2015 investment value with at least one other policyholder but whose location is unique. Location means the latitude and longitude together. Round the total to two decimal places.",
    ar: "هات إجمالي قيمة استثمارات 2016 لأصحاب وثايق التأمين اللي استثمروا نفس المبلغ في 2015 زي شخص تاني على الأقل، بس محدش تاني في نفس موقعهم. الموقع بيتحدد بخط العرض وخط الطول مع بعض. قرّب الإجمالي لخانتين عشريتين.",
  },
  185: {
    en: "Show the department name, employee name, and salary for everyone earning one of their department's three highest distinct salaries. Employees tied on salary all qualify at that level, so a department can have more than three results.",
    ar: "هات اسم القسم واسم الموظف ومرتبه لكل واحد بياخد مرتب من أعلى 3 قيم مختلفة في قسمه. كل اللي بياخدوا نفس المرتب المؤهِّل يطلعوا، فممكن القسم يطلع له أكتر من 3 موظفين.",
  },

  1667: {
    en: "Show user IDs and names with only the first letter uppercase and every other letter lowercase, regardless of how the names were entered. Sort by user ID, smallest first.",
    ar: "هات أرقام المستخدمين وأساميهم بحيث أول حرف في كل اسم يبقى كابيتال وباقي الحروف صغيرة، مهما كان الاسم مكتوب إزاي. رتّب برقم المستخدم من الأصغر للأكبر.",
  },
  1527: {
    en: "Show the ID, name, and full conditions list of patients with type 1 diabetes. Its codes start with 'DIAB1' and can appear anywhere in the space-separated list. 'DIAB1' in the middle of a code does not count.",
    ar: "هات رقم واسم المريض وقايمة حالاته كاملة لو عنده سكر من النوع الأول. كود الحالة بيبدأ بـ'DIAB1' وينفع يكون في أي مكان في القايمة اللي الأكواد فيها مفصولة بمسافات. لو 'DIAB1' جت في نص الكود مش في أوله، ما تتحسبش.",
  },
  196: {
    en: "Remove duplicate emails from the Person table itself, leaving only the row with the smallest ID for each email. Leave the other emails alone; simply displaying a deduplicated list is not enough.",
    ar: "امسح الإيميلات المكررة من جدول الأشخاص نفسه، وسيب لكل إيميل السطر اللي رقمه أصغر. الإيميلات اللي مش متكررة تفضل زي ما هي، ومجرد عرض قايمة من غير تكرار مش كفاية.",
  },
  176: {
    en: "Return the second-highest distinct salary. If several employees earn the top salary, it still counts as one salary level. If fewer than two distinct salaries exist, return one row with a null value.",
    ar: "هات تاني أعلى مرتب من قيم المرتبات المختلفة. لو أكتر من موظف بياخد أعلى مرتب، القيمة دي تتحسب مرة واحدة. لو مفيش قيمتين مختلفتين على الأقل، رجّع سطر واحد بقيمة null.",
  },
  1484: {
    en: "For each sale date, show how many different products were sold and list their names alphabetically, separated by commas. A product sold more than once that day counts and appears only once. Put the earliest dates first.",
    ar: "لكل تاريخ بيع، هات عدد المنتجات المختلفة اللي اتباعت وأساميها بالترتيب الأبجدي وبينها فواصل. لو نفس المنتج اتباع كذا مرة في اليوم، يتحسب ويطلع مرة واحدة بس. رتّب التواريخ من الأقدم للأحدث.",
  },
  1327: {
    en: "Show the name and total units ordered for each product with at least 100 units ordered in February 2020. The 100-unit minimum is for the whole month, not a single order. Orders outside February do not count.",
    ar: "هات اسم كل منتج وإجمالي الوحدات اللي اتطلبت منه لو وصل لـ100 وحدة أو أكتر في فبراير 2020. الحد ده لإجمالي الشهر، مش لطلب واحد. أي طلب برّه فبراير ما يتحسبش.",
  },
  1517: {
    en: "Return all details for users whose email ends exactly with lowercase '@leetcode.com'. The part before the @ must start with an English letter and may contain only English letters, digits, underscores, periods, or hyphens.",
    ar: "هات كل بيانات المستخدمين اللي إيميلهم بينتهي بـ'@leetcode.com' بالظبط بحروف صغيرة. الجزء اللي قبل علامة @ لازم يبدأ بحرف إنجليزي، وبعده مسموح بس بحروف إنجليزي أو أرقام أو شرطة سفلية أو نقطة أو شرطة عادية.",
  },
};