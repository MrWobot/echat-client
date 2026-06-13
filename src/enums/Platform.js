const Platform=
{
	Unknown:0,
	Browser:1,
	Android:2,
	Windows:3,
	IOS:4,
	Mac:5
};
Platform.getString = function(value){
	const key = Object.keys(Platform).find(key => 
        Platform[key] === value);
	if(!key)
		return 'Unknown';
	return key;
};
Platform.isMobile = (value)=>{
	switch(value){
		case Platform.Android:
		case Platform.IOS:
			return true;
		default:
			return false;
	}
};
export default Platform;