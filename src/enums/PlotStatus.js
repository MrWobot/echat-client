const PlotStatus = {
    Available:4,
    ComingSoon:3,
    FutureRelease:6,
    SoldOrUnavailable:2,
	Reserved:8,
	EarlyBird:9,
	Exchanged:10
};
PlotStatus.getTextValueObjects = function(){
	if(!PlotStatus._textValueObjects)
		PlotStatus._textValueObjects = Object.keys(PlotStatus).map(key=>({text:key, value:PlotStatus[key]}));
	return PlotStatus._textValueObjects;
};
export default PlotStatus;