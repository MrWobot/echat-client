import isNullOrUndefined from '../core/isNullOrUndefined';
let textValueObjects;
const XRating={
	ChildFriendly:0,
	/*A:1,
	B:2,
	X:4,
	XX:8,*/
	XXX:16
};
XRating.getString = function(xRating){
	switch(xRating){
		case XRating.ChildFriendly:
			return 'Child friendly';
		case XRating.A:
			return 'A';
		case XRating.B:
			return 'B';
		case XRating.X:
			return 'X';
		case XRating.XX:
			return 'XX';
		case XRating.XXX:
			return 'XXX';
	}
};
XRating.getValues=function(){
	return Object.values(XRating).filter(value=>typeof(value)!=='function');
};
XRating.getTextValueObjects=function(){
	if(!isNullOrUndefined(XRating._textValueObjects))
		return XRating._textValueObjects;
	XRating._textValueObjects = XRating.getValues().map(v=>{return {value:v, text:XRating.getString(v)};});
	return XRating._textValueObjects;
};
export default XRating;
