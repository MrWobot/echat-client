import i from '../ui_core/i';
import AssociateType from './AssociateType';
import isNullOrUndefined from '../core/isNullOrUndefined';
let textValueObjects;
const VisibleTo={
	MeOnly:1,
	Friend:AssociateType.Friend,
	Family:AssociateType.Family,
	Collegue:AssociateType.Collegue,
	Public:16
};
VisibleTo.getString = function(visibleTo){
	switch(visibleTo){
		case VisibleTo.MeOnly:
			return 'Me Only';
		case VisibleTo.Friend:
			return 'Friend';
		case VisibleTo.Family:
			return 'Family';
		case VisibleTo.Collegue:
			return 'Collegue';
		case VisibleTo.Public:
			return 'Public';
	}
};
VisibleTo.getIconSrc = function(visibleTo){
	switch(visibleTo){
		case VisibleTo.MeOnly:
			return i('Lock');
		case VisibleTo.Friend:
			return i('Associates');
		case VisibleTo.Family:
			return i('Family');
		case VisibleTo.Collegue:
			return i('WorkPhone');
		case VisibleTo.Public:
			return i('Eye');
	}
};
VisibleTo.getValues=function(){
	return Object.values(VisibleTo).filter(value=>typeof(value)!=='function');
};
VisibleTo.getTextValueObjects=function(){
	if(!isNullOrUndefined(VisibleTo._textValueObjects))
		return VisibleTo._textValueObjects;
	VisibleTo._textValueObjects = VisibleTo.getValues().map(v=>{return {value:v, text:VisibleTo.getString(v)};});
	return VisibleTo._textValueObjects;
};
export default VisibleTo;
