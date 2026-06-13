const Title ={
        Mr:1,
        Mrs:2,
        Miss:3,
        Ms:4
	};
Title.getString=function(value){
	switch(value){
		case Title.Mr:
			return 'Mr';
		case Title.Mrs:
			return 'Mrs';
		case Title.Miss:
			return 'Miss';
		case Title.Ms:
			return 'Ms';
		default:
			return '';
	}
};
Title.getValues=function(){
	return Object.values(Title).filter(value=>typeof(value)!=='function');
};
export default Title;