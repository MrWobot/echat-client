import hasFlag from '../core/hasFlag';
const DaysOfWeek = {
	Monday:1,
	Tuesday:2,
	Wednesday:4,
	Thursday:8,
	Friday:16,
	Saturday:32,
	Sunday:64
};
DaysOfWeek.getString = function(value){
	switch(value){
		case DaysOfWeek.Monday:
			return 'monday';
		case DaysOfWeek.Tuesday:
			return 'tuesday';
		case DaysOfWeek.Wednesday:
			return 'wednesday';
		case DaysOfWeek.Thursday:
			return 'thursday';
		case DaysOfWeek.Friday:
			return 'friday';
		case DaysOfWeek.Saturday:
			return 'saturday';
		case DaysOfWeek.Sunday:
			return 'sunday';
	}
}
DaysOfWeek.getStrings = function(value){
	const strings=[];
	if(hasFlag(DaysOfWeek.Monday, value))
		strings.push('monday');
	if(hasFlag(DaysOfWeek.Tuesday, value))
		strings.push('tuesday');
	if(hasFlag(DaysOfWeek.Wednesday, value))
		strings.push('wednesday');
	if(hasFlag(DaysOfWeek.Thursday, value))
		strings.push('thursday');
	if(hasFlag(DaysOfWeek.Friday, value))
		strings.push('friday');
	if(hasFlag(DaysOfWeek.Saturday, value))
		strings.push('saturday');
	if(hasFlag(DaysOfWeek.Sunday, value))
		strings.push('sunday');
	return strings;
}
export default DaysOfWeek;