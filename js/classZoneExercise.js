class ClassZoneExercise extends Exercise {
    constructor(tasksCount) {
        super();
        this.caption = "Определение класса зоны по ПУЭ и ФЗ-123";
        this.tasks = RandomSelect(ClassZoneTasks, tasksCount);
    }
}
