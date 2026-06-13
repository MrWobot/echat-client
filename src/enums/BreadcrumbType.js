const BreadcrumbType={
        UnknownOrNone:0,
        Test:1,
		MapSender:2,
		StartDownload:3,
		ClickedDownload:4,
		GotMapSenderResponse:5,
		GotStartDownloadResponse:6,
		GotNewToken:7,
		UserAgent:8,
		Url:9
};
BreadcrumbType.getString = function(value){
	const key = Object.keys(BreadcrumbType).find(key => 
        BreadcrumbType[key] === value);
	if(!key)
		return 'UnknownOrNone';
	return key;
};
export default  BreadcrumbType;