//Виды взрывозащиты по уровням (СП 423, табл. 5.3; ГОСТ 31610.0-2019).
//Современная маркировка: уровень + Ex + виды с буквой уровня + подгруппа + Т-класс + EPL, например "1Ex db eb IIB T4 Gb".
//Старая маркировка (ГОСТ 30852.0-2002 и ранее) - без пробелов и EPL, например "1ExdIIBT4"; генерируется только для уровней 0 и 1.
const MODERN_TYPES = [
    ["ia", "ma"],
    ["db", "eb", "ib", "mb", "pxb", "pyb", "ob", "q"],
    ["ec", "ic", "mc", "pzc"]
];
const OLD_TYPES = [
    ["ia"],
    ["d", "e", "ib", "p", "o", "q"]
];
const EPL_BY_LEVEL = ["Ga", "Gb", "Gc"];
const OLD_MARKING_SHARE = 0.2;

class DeviceMarkingTask extends TaskBase {
    marking = "";

    constructor() {
        super();

        //формат и уровень
        const isOld = Math.random() < OLD_MARKING_SHARE;
        const level = isOld ? RandomSelectOne([0, 1]) : RandomSelectOne([0, 1, 2]);
        this.tests.push(new OneInManySelectTest(
            "",
            [0, 1, 2].map(function(v) {
                return LevelToString(v);
            }),
            LevelToString(level),
            "Уровень взрывозащиты..."
        ))

        //вид(ы): для уровня 0 - один вид, для уровней 1 и 2 - один или два
        const allTypes = isOld ? OLD_TYPES[level] : MODERN_TYPES[level];
        const n = level == 0 ? 1 : 1 + Math.round(Math.random());
        //два вида - только из часто сочетаемых d, e, i, m (например, "db eb", "eb ib")
        const typesForSelect = n == 2 ? allTypes.filter(t => "deim".includes(t.charAt(0))) : allTypes;
        const selectedTypes = RandomSelect(typesForSelect, n);

        let selectedTypesStrings = [];
        for (const t of selectedTypes) {
            const s = TypeToString(t);
            if (!selectedTypesStrings.includes(s))
                selectedTypesStrings.push(s);
        }
        const allOptsStrings = ["d", "e", "i", "m", "p", "o", "q"].map(TypeToString);

        this.tests.push(new ManyInManyTest(
            "Вид(ы) взрывозащиты:",
            allOptsStrings,
            selectedTypesStrings
        ));

        //группа/подгруппа: для видов d и i подгруппа обязательна
        const needSubgroup = selectedTypes.some(t => t.charAt(0) == "d" || t.charAt(0) == "i");
        const allGroups = needSubgroup ? ["IIA", "IIB", "IIC"] : ["II", "IIA", "IIB", "IIC"];
        const selectedGroup = RandomSelectOne(allGroups);
        let correctGroups = [];
        switch (selectedGroup) {
            case "IIA":
                correctGroups = ["IIA"];
                break;
            case "IIB":
                correctGroups = ["IIA", "IIB"];
                break;
            case "II":
            case "IIC":
                correctGroups = ["IIA", "IIB", "IIC"];
                break;
        }
        this.tests.push(new ManyInManyTest(
            "Является взрывозащищенным для взрывоопасных смесей категории(ий):",
            ["I", "IIA", "IIB", "IIC"],
            correctGroups
        ))

        //температурный класс
        const allTemps = ["T1", "T2", "T3", "T4", "T5", "T6"];
        const selectedTemp = RandomSelectOne(allTemps);
        const correctTemps = allTemps.slice(0, allTemps.indexOf(selectedTemp) + 1);
        this.tests.push(new ManyInManyTest(
            "Является взрывозащищенным для взрывоопасных смесей групп(ы):",
            allTemps,
            correctTemps
        ))

        if (isOld)
            this.marking = `${level}Ex${selectedTypes.join("")}${selectedGroup}${selectedTemp}`;
        else
            this.marking = `${level}Ex ${selectedTypes.join(" ")} ${selectedGroup} ${selectedTemp} ${EPL_BY_LEVEL[level]}`;
    }

    GetHtmlElement() {
        const div = document.createElement("div");

        const caption = document.createElement("h3");
        caption.innerHTML = "Расшифруйте маркировку взрывозащищенного электрооборудования:";
        div.appendChild(caption);

        const pMarking = document.createElement("h2");
        pMarking.innerText = this.marking;
        div.appendChild(pMarking);

        for (const test of this.tests) {
            div.appendChild(test.GetHtmlElement());
        }

        return div;
    }
}
