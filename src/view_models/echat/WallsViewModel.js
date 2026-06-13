import exposeBinding from '../../mvvm/exposeBinding';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import WallViewModel from './WallViewModel';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import EChatUserAPI from '../../api/EChatUserAPI';
const MAX_N_ENTRIES = 3;
export default function WallsViewModel(){
	const self = this;
	enableAcceptBindings(self);
	eventEnable(self);
	let menuExpanded = false, wall = null, contextInfo;
	const entries = [], disposes = [];
	const mapConversationIdToWall = new Map();
	const changed = self.bindingsHandler.changed;
	Object.defineProperty(self, "menuExpanded", {
		get (){
			return menuExpanded;
		},
		set (value){
			if(menuExpanded===value)return;
			menuExpanded = value;
			self.bindingsHandler.changed('menuExpanded', value);
		},
		enumerable: true
	});
	Object.defineProperty(self, "contextInfo", {
		get (){
			return contextInfo;
		},
		enumerable: true
	});
	const _setContextInfo = (value)=>{
		if(contextInfo===value)return;
		contextInfo = value;
		self.bindingsHandler.changed('contextInfo', value);
	};
	Object.defineProperty(self, "wall", {
		get (){
			return wall;
		},
		enumerable: true
	});
	const _setWall = (value)=>{
		if(wall){
			wall.visible = false;
		}
		wall = value;
		if(wall){
			wall.visible = true;
			const index = entries.indexOf(wall);
			if(index>=0){
				entries.splice(index, 1);
			}
			entries.push(wall);
		}
		changed('wall', value);
	};
	const overflowWalls = ()=>{
		while(entries.length>MAX_N_ENTRIES){
			const wall = entries.splice(0, 1)[0];
			const {conversationId}=wall;
			if(conversationId)
				mapConversationIdToWall.delete(conversationId);
			wall.dispose();
		}
	};
	const gotConversationId = (wall)=>{
		if(entries.indexOf(wall)<0)return;
		mapConversationIdToWall.set(wall.conversationId, wall);
	};
	self.showWall = ({userId})=>{
		let wall = entries.filter(w=>w.userId===userId)[0];
		self.menuExpanded = false;
		_setContextInfo(null);
		if(!wall)
		{	
			wall = new WallViewModel({userId, gotConversationId});
			_setWall(wall);
			self.dispatchEvent({type:'addWall', wall});
			overflowWalls();
		}
		else{
			_setWall(wall);
		}
		wall.userProfileSummary.whenLoaded().then(()=>{
			if(self.wall !== wall)return;
			const {username}=wall.userProfileSummary;
			_setContextInfo({title:username?username:'?', titleExtraInfo:'(Wall)'});
		}).catch(console.error);
		self.dispatchEvent({type:'active'});
	};
	self.dispose= ()=>{
		disposes.forEach(d=>d());
		self.bindingsHandler.dispose();
		self.dispatchEvent({type:'dispose'});
	};
	UserPopupMenuViewModel.instance.addEventListener('showWall', self.showWall);
	exposeBinding(this, 'menuExpanded', ()=>menuExpanded, (value)=>menuExpanded = value);
	exposeBinding(this, 'contextInfo', ()=>contextInfo);
	exposeBinding(this, 'wall', ()=>wall);
}