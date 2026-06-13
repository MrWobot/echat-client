import isNullOrUndefined from '../core/isNullOrUndefined';
const MapLayerStyles = {
	RoadOnDemand:'RoadOnDemand',
	Aerial:'Aerial',
	AerialWithLabelsOnDemand:'AerialWithLabelsOnDemand',
	CanvasDark:'CanvasDark',
	OrdnanceSurvey:'OrdnanceSurvey',
};
MapLayerStyles.getValues = function(){
	return Object.values(MapLayerStyles).filter(value=>typeof(value)!=='function');
};
MapLayerStyles.getString = function(value){
	switch(value){
		case MapLayerStyles.RoadOnDemand:
			return 'Road On Demand';
		case MapLayerStyles.Aerial:
			return 'Aerial';
		case MapLayerStyles.AerialWithLabelsOnDemand:
			return 'Aerial With Labels';
		case MapLayerStyles.CanvasDark:
			return 'Canvas Dark';
		case MapLayerStyles.OrdnanceSurvey:
			return 'Ordnance Survey';
	}
};
MapLayerStyles.getTextValueObjects=function(){
	if(!isNullOrUndefined(MapLayerStyles._textValueObjects))
		return MapLayerStyles._textValueObjects;
	MapLayerStyles._textValueObjects = MapLayerStyles.getValues()
		.map(v=>{return {value:v, text:MapLayerStyles.getString(v)};});
	return MapLayerStyles._textValueObjects;
};
export default MapLayerStyles;