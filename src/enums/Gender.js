const Gender ={
	NotDisclosed:0,
	Woman:1,
	Man:2,
	Transgender:4,
	NonBinary:8,
    PreferNotToSay:16
};
Gender.getString=function(value){
	switch(value){
		case Gender.NotDisclosed:
			return 'Not disclosed';
		case Gender.Woman:
			return 'Woman';
		case Gender.Man:
			return 'Man';
		case Gender.Transgender:
			return 'Transgender';
		case Gender.NonBinary:
			return 'Non-binary';
		case Gender.PreferNotToSay:
			return 'Prefer not to say';
		default:
			return '';
	}
};
Gender.getValues=function(){
	return Object.values(Gender).filter(value=>typeof(value)!=='function');
};
export default Gender;