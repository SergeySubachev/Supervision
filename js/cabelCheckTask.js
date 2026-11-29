class CabelCheckTask extends TaskBase {
    cabelThreadTest = OneInManySelectTest.prototype;
    cabelIsolateTest = OneInManySelectTest.prototype;
    cabelCoverTest = OneInManySelectTest.prototype;
    cabelBronTest = OneInManySelectTest.prototype;
    cabelUnderBronTest = null;
    cabelOuterCoverTest = null;
    cabelThreadCheckTest = OneInManySelectTest.prototype;
    cabelIsolateCheckTest = OneInManySelectTest.prototype;
    cabelCoverCheckTest = OneInManySelectTest.prototype;
    cabelFireTest = OneInManySelectTest.prototype;
    cabelFireCheckTest = OneInManySelectTest.prototype;
    marking = "";

    constructor() {
        super();

        //маркировка: половина кабелей - современной конструкции (ПВХ, сшитый ПЭ или резина, ВВГ, ВБбШв и т.п.),
        //остальные - из любых сочетаний элементов, чтобы в задачах были и соответствующие, и несоответствующие кабели
        const modern = Math.random() < 0.5;

        this.cabelThreadTest = new CabelThreadTest();
        if (modern) SetCorrectOption(this.cabelThreadTest, Math.random() < 0.7 ? Thread_М : Thread_А);
        const sThread = this.cabelThreadTest.correctOptionObject.marks;

        this.cabelIsolateTest = new CabelIsolateTest();
        if (modern) SetCorrectOption(this.cabelIsolateTest, RandomSelectOne([Isolate_В, Isolate_Пв, Isolate_Пвс, Isolate_Р]));
        const isolate = this.cabelIsolateTest.correctOptionObject;
        const sIsolate = isolate.marks;

        const modernCovers = isolate == Isolate_Р ? [Cover_В, Cover_Н] : [Cover_В];
        this.cabelCoverTest = new CabelCoverTest(modern ? modernCovers : AllowedCovers(isolate));
        const cover = this.cabelCoverTest.correctOptionObject;
        const sCover = cover.marks;

        this.cabelBronTest = new CabelBronTest();
        if (modern) SetCorrectOption(this.cabelBronTest, RandomSelectOne([Bron_н, Bron_Б]));
        const sBron = this.cabelBronTest.correctOptionObject.marks;
        let sUnderBron = "";
        let sOuterCover = "Г"; //у небронированных кабелей - без наружного покрова

        this.tests = [this.cabelThreadTest, this.cabelIsolateTest, this.cabelCoverTest, this.cabelBronTest];

        if (sBron != "") {
            this.cabelUnderBronTest = new CabelUnderBronTest();
            if (modern) SetCorrectOption(this.cabelUnderBronTest, UnderBron_б);
            sUnderBron = this.cabelUnderBronTest.correctOptionObject.marks;
            this.tests.push(this.cabelUnderBronTest);

            this.cabelOuterCoverTest = new CabelOuterCoverTest();
            if (modern) SetCorrectOption(this.cabelOuterCoverTest, OuterCover_Шв);
            sOuterCover = this.cabelOuterCoverTest.correctOptionObject.marks;
            this.tests.push(this.cabelOuterCoverTest);
        }

        //исполнение «нг» - только у конструкций, которые так выпускаются:
        //не бумажная изоляция, не полиэтиленовая оболочка, у бронированных - без подушки или с ПВХ шлангом и с ПВХ шлангом поверх брони либо без покрова
        const canBeFireproof = !ISOLATE_PAPER.includes(isolate) && cover != Cover_П &&
            (sBron == "" || ([UnderBron_б, UnderBron_в].includes(this.cabelUnderBronTest.correctOptionObject) &&
                [OuterCover_Шв, OuterCover_Г].includes(this.cabelOuterCoverTest.correctOptionObject)));
        this.cabelFireTest = new CabelFireTest(canBeFireproof);
        this.tests.push(this.cabelFireTest);

        //проверка - для зоны класса 2а по СП 423
        const isSatisfy = "соответствует";
        const isNotSatisfy = "не соответствует";

        //п. 10.2.4: в зонах классов 0, 1а, 1г, 2а, 2г - кабели с медными жилами
        this.cabelThreadCheckTest = new CabelPartCheckTest(this.cabelThreadTest.correctOptionObject == Thread_А ? isNotSatisfy :isSatisfy);
        this.tests.push(this.cabelThreadCheckTest);

        //п. 10.2.2: полиэтиленовая изоляция допускается при оболочке из материала, не распространяющего горение
        const isolateSatisfy = ISOLATE_PE.includes(isolate) && cover == Cover_П ? isNotSatisfy : isSatisfy;
        this.cabelIsolateCheckTest = new CabelPartCheckTest(isolateSatisfy);
        this.tests.push(this.cabelIsolateCheckTest);

        //п. 10.1.9, 10.2.1: оболочка не должна распространять горение
        const coverSatisfy = cover == Cover_П ? isNotSatisfy : isSatisfy;
        this.cabelCoverCheckTest = new CabelPartCheckTest(coverSatisfy);
        this.tests.push(this.cabelCoverCheckTest);

        //СП 423 п. 10.2.1, 10.2.3: во взрывоопасных зонах всех классов - кабели, не распространяющие горение (исполнение «нг»);
        //ФЗ-123 ст. 82 ч. 8: кабели, прокладываемые открыто, должны быть не распространяющими горение
        this.cabelFireCheckTest = new CabelPartCheckTest(this.cabelFireTest.correctOptionObject == Fire_нет ? isNotSatisfy : isSatisfy);
        this.tests.push(this.cabelFireCheckTest);

        this.marking = "";
        if (sIsolate == "Ц") this.marking = sIsolate + sThread + sCover + sBron + sUnderBron + sOuterCover;
        else if (sIsolate == "-В") this.marking = sThread + sCover + sBron + sUnderBron + sOuterCover + sIsolate;
        else if (sIsolate == "Р") this.marking = sThread + sCover + sIsolate + sBron + sUnderBron + sOuterCover;
        else this.marking = sThread + sIsolate + sCover + sBron + sUnderBron + sOuterCover;
        this.marking += this.cabelFireTest.mark;
    }

    GetHtmlElement() {
        const div = document.createElement("div");

        const caption = document.createElement("h3");
        caption.innerHTML = "Проверка соответствия кабелей силовой сети классу взрывоопасной зоны";
        div.appendChild(caption);

        const pClassZone = document.createElement("p");
        pClassZone.innerHTML = "Класс зоны по СП 423: 2а.";
        div.appendChild(pClassZone);

        const pMarking = document.createElement("p");
        pMarking.innerHTML = `Кабель марки ${this.marking}.`;
        div.appendChild(pMarking);

        const table = document.createElement("table");
        {
            const tbody = document.createElement("tbody");
            {
                let tr = document.createElement("tr");
                {
                    let td = document.createElement("td");
                    td.innerText = "Жилы";
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelThreadTest.GetHtmlElement());
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelThreadCheckTest.GetHtmlElement());
                    tr.appendChild(td);
                }
                tbody.appendChild(tr);
                tr = document.createElement("tr");
                {
                    let td = document.createElement("td");
                    td.innerText = "Изоляция";
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelIsolateTest.GetHtmlElement());
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelIsolateCheckTest.GetHtmlElement());
                    tr.appendChild(td);
                }
                tbody.appendChild(tr);
                tr = document.createElement("tr");
                {
                    let td = document.createElement("td");
                    td.innerText = "Оболочка";
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelCoverTest.GetHtmlElement());
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelCoverCheckTest.GetHtmlElement());
                    tr.appendChild(td);
                }
                tbody.appendChild(tr);
                tr = document.createElement("tr");
                {
                    let td = document.createElement("td");
                    td.innerText = "Броня";
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelBronTest.GetHtmlElement());
                    tr.appendChild(td);
                    td = document.createElement("td");
                    tr.appendChild(td);
                }
                tbody.appendChild(tr);
                if (this.cabelUnderBronTest != null) {
                    tr = document.createElement("tr");
                    let td = document.createElement("td");
                    td.innerText = "Подушка под броней";
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelUnderBronTest.GetHtmlElement());
                    tr.appendChild(td);
                    td = document.createElement("td");
                    tr.appendChild(td);
                    tbody.appendChild(tr);
                }
                if (this.cabelOuterCoverTest != null) {
                    tr = document.createElement("tr");
                    let td = document.createElement("td");
                    td.innerText = "Наружный покров";
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelOuterCoverTest.GetHtmlElement());
                    tr.appendChild(td);
                    td = document.createElement("td");
                    tr.appendChild(td);
                    tbody.appendChild(tr);
                }
                tr = document.createElement("tr");
                {
                    let td = document.createElement("td");
                    td.innerText = "Исполнение";
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelFireTest.GetHtmlElement());
                    tr.appendChild(td);
                    td = document.createElement("td");
                    td.appendChild(this.cabelFireCheckTest.GetHtmlElement());
                    tr.appendChild(td);
                }
                tbody.appendChild(tr);
            }
            table.classList.add("w3-table");
            table.classList.add("w3-bordered");
            table.appendChild(tbody);
        }
        div.appendChild(table);

        return div;
    }
}