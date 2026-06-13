export default class IATTokenHelper{
	static split(token){
		const splits = token.split('_');
		return {nodeId:parseInt(splits[0]), sessionId:parseInt(splits[1]), token:splits[2]};
	}
}