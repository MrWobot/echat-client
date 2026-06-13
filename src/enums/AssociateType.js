import i from '../ui_core/i';
const AssociateType = {
	Friend:2,
	Family:4,
	Collegue:8
};
AssociateType.getString = function(associateType){
	switch(associateType){
		case AssociateType.Friend:
			return 'Friend';
		case AssociateType.Family:
			return 'Family';
		case AssociateType.Collegue:
			return 'Collegue';
	}
};
AssociateType.getIconSrc = function(associateType){
	switch(associateType){
		case AssociateType.Friend:
			return i('Associates');
		case AssociateType.Family:
			return i('Family');
		case AssociateType.Collegue:
			return i('WorkPhone');
	}
};
AssociateType.getValues=function(){
	return Object.values(AssociateType).filter(value=>typeof(value)!=='function');
};
AssociateType.textValueObjs = AssociateType.getValues().map(v=>{return {value:v, text:AssociateType.getString(v)};});
export default AssociateType;
