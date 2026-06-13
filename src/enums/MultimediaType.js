import isNullOrUndefined from '../core/isNullOrUndefined';
const MultimediaType={	
	ProfilePicture:1,
	ConversationPicture:2,
	MessagePicture:3,
	MessageVideo:4,
	CustomEmoticon:5
};
const mapValueToString = new Map();
for(var key in MultimediaType){
	const value = MultimediaType[key];
	if(typeof(value)==='function')continue;
	mapValueToString.set(value, key);
}
MultimediaType.getPath = (value)=>{
	const path = mapValueToString.get(value);
	if(isNullOrUndefined(path))
		throw new Error(`had no mapping for value ${value}`);
	return path;
};
export default MultimediaType;
