class TestBase {
    text = "";
    options = [];

    constructor(text, options) {
        this.text = text;
        this.options = options;
    }

    IsComplete() {
        return true;
    }

    GetResult() {
        return 1;
    }

    //обучающий режим: подсветить ответ зеленым или красным
    Highlight() { }
}

//сбросить подсветку при изменении ответа (переключатели, флажки)
function ClearHighlightOnChange(divElement) {
    divElement.addEventListener("change", () => {
        for (const span of divElement.getElementsByTagName("span")) {
            span.style.background = "";
        }
        const pText = divElement.querySelector("p");
        if (pText) pText.style.color = "";
    });
}

//подсветить только текст выбранных вариантов (переключатели, флажки);
//isCorrectOption - правильно ли выбран вариант
function HighlightCheckedOptions(divElement, isCorrectOption) {
    for (const input of divElement.getElementsByTagName("input")) {
        const span = input.nextElementSibling;
        span.style.background = input.checked ? (isCorrectOption(input.value) ? "MediumSeaGreen" : "Tomato") : "";
        span.style.padding = "0 4px";
        span.style.borderRadius = "3px";
    }
}

class OneInManySelectTest extends TestBase {
    selectElement = HTMLElement.prototype;
    defaultValue = "";
    correctOption = "";
    answeredOption = "";

    constructor(text, options, correctOption, defaultValue = "Выберите ответ...") {
        super(text, options);
        this.defaultValue = defaultValue;
        this.correctOption = correctOption;
    }

    Highlight() {
        //только текст выбранного значения, раскрывающийся список остается черным
        this.selectElement.style.color = this.GetResult() == 1 ? "SeaGreen" : "Crimson";
        this.selectElement.style.fontWeight = "bold";
        for (const option of this.selectElement.options) {
            option.style.color = "black";
            option.style.fontWeight = "normal";
        }
    }

    GetHtmlElement() {
        const div = document.createElement("div");
        
        if (this.text != "") {
            const pText = document.createElement("p");
            pText.innerHTML = this.text;
            pText.style.lineHeight = "1.0";
            div.append(pText);
        }

        this.selectElement = document.createElement("select");
        this.selectElement.classList.add("w3-select");
        //ответ изменен - подсветка прежнего ответа больше не верна
        this.selectElement.addEventListener("change", () => {
            this.selectElement.style.color = "";
            this.selectElement.style.fontWeight = "";
        });
        div.append(this.selectElement);

        var option = document.createElement("option");
        this.selectElement.appendChild(option);
        option.innerText = this.defaultValue;
        option.value = "none";
        option.disabled = true;
        option.selected = true;

        for (const it of this.options) {
            option = document.createElement("option");
            option.innerText = it;
            this.selectElement.appendChild(option);
        }

        return div;
    }

    IsComplete() {
        const val = this.selectElement.value;
        if (val != "none") {
            this.answeredOption = val;
            return true;
        }
        return false;
    }

    GetResult() {
        if (this.answeredOption == this.correctOption)
            return 1;
        else
            return 0;
    }
}

class OneInManyRadioTest extends TestBase {
    divElement = HTMLElement.prototype;
    correctOption = "";
    answeredOption = "";

    constructor(text, options, correctOption) {
        super(text, options);
        this.correctOption = correctOption;
    }

    Highlight() {
        HighlightCheckedOptions(this.divElement, value => value == this.correctOption);
    }

    GetHtmlElement() {
        this.divElement = document.createElement("div");
        ClearHighlightOnChange(this.divElement);
        
        if (this.text != "") {
            const pText = document.createElement("p");
            pText.innerHTML = this.text;
            pText.style.lineHeight = "1.0";
            pText.style.marginBottom = "0%";
            this.divElement.append(pText);
        }

        for (const it of this.options) {
            const p = document.createElement("p");
            p.style.lineHeight = "1.0";
            p.style.margin = "0%";
            this.divElement.appendChild(p);
    
            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = this.text;
            radio.value = it;
            radio.style.marginRight = "6px";

            p.appendChild(radio);

            const span = document.createElement("span");
            span.innerText = it;
            p.appendChild(span);
        }

        return this.divElement;
    }

    IsComplete() {
        let inputs = this.divElement.getElementsByTagName("input");
        for (const input of inputs) {
            if (input.checked) {
                this.answeredOption = input.value;
                return true;
            }
        }
        return false;       
    }

    GetResult() {
        if (this.answeredOption == this.correctOption)
            return 1;
        else
            return 0;
    }
}

class ManyInManyTest extends TestBase {
    divElement = HTMLElement.prototype;
    correctOptions = [];
    answeredOptions = [];

    constructor(text, options, correctOptions) {
        super(text, options);
        this.correctOptions = correctOptions;
    }

    Highlight() {
        HighlightCheckedOptions(this.divElement, value => this.correctOptions.includes(value));
        //все отмеченные верны, но отмечены не все нужные - подсветить текст вопроса
        const pText = this.divElement.querySelector("p");
        if (this.text != "" && pText) {
            const isMissing = this.GetResult() != 1 && this.answeredOptions.every(it => this.correctOptions.includes(it));
            pText.style.color = isMissing ? "Tomato" : "";
        }
    }

    GetHtmlElement() {
        this.divElement = document.createElement("div");
        ClearHighlightOnChange(this.divElement);
        
        if (this.text != "") {
            const pText = document.createElement("p");
            pText.innerHTML = this.text;
            pText.style.lineHeight = "1.0";
            pText.style.marginBottom = "0%";
            this.divElement.append(pText);
        }

        for (const it of this.options) {
            const p = document.createElement("p");
            p.style.lineHeight = "1.0";
            p.style.margin = "0%";
            this.divElement.appendChild(p);
    
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = it;
            checkbox.style.marginRight = "6px";
            p.appendChild(checkbox);

            const span = document.createElement("span");
            span.innerText = it;
            p.appendChild(span);
        }

        return this.divElement;
    }

    //если отметили хотя бы один вариант
    IsComplete() {
        this.answeredOptions = [];
        let inputs = this.divElement.getElementsByTagName("input");
        for (const input of inputs) {
            if (input.checked) {
                this.answeredOptions.push(input.value);
            }
        }
        return this.answeredOptions.length > 0;
    }

    GetResult() {
        //если что-то не отметили - 0
        for (const it of this.correctOptions) {
            if (this.answeredOptions.indexOf(it) < 0) {
                return 0;
            }
        }

        //если отметили что-то лишнее - 0
        for (const it of this.answeredOptions) {
            if (this.correctOptions.indexOf(it) < 0) {
                return 0;
            }
        }

        //только если полное совпадение отмеченных и неотмеченных
        return 1;
    }
}
