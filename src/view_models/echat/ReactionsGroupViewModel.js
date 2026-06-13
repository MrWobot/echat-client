import eventEnable from '../../core/eventEnable';
import CurrentUserId from '../../authentication/CurrentUserId';
export default function ReactionsGroup({
	code, multimediaToken, clicked
}){
	const self = this;
	eventEnable(self);
	self.code = code;
	self.multimediaToken = multimediaToken;
	self.clicked = ()=>clicked(self);
	const userIds = new Set();
	Object.defineProperty(self, "size", {		
		get (){
			return userIds.size;
		},
		enumerable: true
	});
	Object.defineProperty(self, "includesMe", {		
		get (){
			return userIds.has(CurrentUserId.get());
		},
		enumerable: true
	});
	const dispatchChanged = ()=>self.dispatchEvent({type:'changed'});
	self.add = (userId)=>{
		if(userIds.has(userId))return;
		userIds.add(userId);
		dispatchChanged();
	};
	self.remove = (userId)=>{
		if(userIds.delete(userId))
			dispatchChanged();
	};
	self.dispose = ()=>{
		self.dispatchEvent({type:'dispose'});
	};
}