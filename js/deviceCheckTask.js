let DeviceTypeEnum = {
    MOTOR: 0,
    APPARATE_FIXED: 1,
    APPARATE_MOBILE: 2,
    LAMP_FIXED: 3,
    LAMP_MOBILE: 4
}

class DeviceCheckTask extends TaskBase {
    classZone = "";
    substanceCategory = "";
    substanceGroup = "";
    deviceName = "";

    constructor(classZone, substanceCategory, substanceGroup, deviceType, deviceName, deviceLevel, deviceGroupArray, deviceTempClassArray) {
        super();

        this.classZone = classZone;
        this.substanceCategory = substanceCategory;
        this.substanceGroup = substanceGroup;
        this.deviceName = deviceName;

        //соответствие уровня (классы зон по ФЗ-123 и СП 423)
        //СП 423 табл. 5.2: зоны 1а, 1г - Ga или Gb (уровни 0, 1); зоны 2а, 2б, 2г - Ga, Gb или Gc (уровни 0, 1, 2)
        //СП 423 п. 11.2: переносные светильники в зонах 1а, 1г, 2а - Gb, в зонах 2б, 2г - Gc
        let levelCorrectOption = "";
        if (deviceLevel == LevelToString(0) || deviceLevel == LevelToString(1))
            levelCorrectOption = "соответствует";
        else {
            switch (deviceType) {
                case DeviceTypeEnum.MOTOR:
                case DeviceTypeEnum.APPARATE_FIXED:
                case DeviceTypeEnum.LAMP_FIXED:
                    if (classZone == "1а" || classZone == "1г")
                        levelCorrectOption = "не соответствует";
                    else
                        levelCorrectOption = "соответствует";
                    break;
                case DeviceTypeEnum.APPARATE_MOBILE:
                case DeviceTypeEnum.LAMP_MOBILE:
                    if (classZone == "1а" || classZone == "1г" || classZone == "2а")
                        levelCorrectOption = "не соответствует";
                    else
                        levelCorrectOption = "соответствует";
                    break;
            }
        }
        this.tests.push(new OneInManyRadioTest(
            "Соответствие по уровню взрывозащиты:",
            ["соответствует", "не соответствует"],
            levelCorrectOption
        ))

        //соответствие категории в.о.с.
        this.tests.push(new OneInManyRadioTest(
            "Соответствие по категории взрывоопасной смеси:",
            ["соответствует", "не соответствует"],
            deviceGroupArray.indexOf(substanceCategory) < 0 ? "не соответствует" : "соответствует"
        ))

        //соответствие группе в.о.с.
        this.tests.push(new OneInManyRadioTest(
            "Соответствие по группе взрывоопасной смеси:",
            ["соответствует", "не соответствует"],
            deviceTempClassArray.indexOf(substanceGroup) < 0 ? "не соответствует" : "соответствует"
        ))
    }

    GetHtmlElement() {
        const div = document.createElement("div");

        const caption = document.createElement("h3");
        caption.innerText = "Проверка соответствия электрооборудования классу взрывоопасной зоны";
        div.appendChild(caption);

        const pClassZone = document.createElement("p");
        pClassZone.innerText = `Класс зоны по СП 423: ${this.classZone}.`;
        div.appendChild(pClassZone);

        const pCatAndGroup = document.createElement("p");
        pCatAndGroup.innerText = `Категория и группа взрывоопасной смеси: ${this.substanceCategory} ${this.substanceGroup}.`;
        div.appendChild(pCatAndGroup);

        const pDeviceName = document.createElement("p");
        pDeviceName.innerText = this.deviceName;
        div.appendChild(pDeviceName);

        for (const test of this.tests) {
            div.appendChild(test.GetHtmlElement());
        }

        return div;
    }
}
