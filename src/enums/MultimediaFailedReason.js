const MultimediaFailedReason={
	TokenInvalid:1,
	SlowDown:2,
	ServerError:3,
	FileTooLarge:4,
	FileTypeNotSupported:5,
	Processing:6
};
MultimediaFailedReason.getDescription = (value)=>{
	for(var key in MultimediaFailedReason){
		if(MultimediaFailedReason[key]===value)
			return key;
	}
};
export default MultimediaFailedReason;
