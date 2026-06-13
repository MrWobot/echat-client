import isNullOrUndefined from '../core/isNullOrUndefined';
const PlaceType = {
		Education:'Education', 
		Entertainment:'Entertainment',
		Food:'Food',
		Site:'Site',
		TrainStation:'Train',
		Hospital:'Hospital',
		Airport:'Airport',
		Shopping:'Shopping',
		Leisure:'Leisure'
	};
PlaceType.getString = function(value){
	return value;
};
PlaceType.getValues=function(){
	return Object.values(PlaceType).filter(value=>typeof(value)!=='function');
};
PlaceType.getTextValueObjects=function(){
	if(!isNullOrUndefined(PlaceType._textValueObjects))
		return PlaceType._textValueObjects;
	PlaceType._textValueObjects = PlaceType.getValues()
		.map(v=>{return {value:v, text:PlaceType.getString(v)};});
	return PlaceType._textValueObjects;
};
export default PlaceType;