import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
export default class RoomSummaryViewModel{
	constructor({conversationId, load, clicked}){
		eventEnable(this);
		this._clicked = clicked;
		this._conversationId =  conversationId;
		this._load = load;
		this.clicked = this.clicked.bind(this);
		this.dispose = this.dispose.bind(this);
		this._gotRoomSummary = this._gotRoomSummary.bind(this);
		this.whenLoaded = this.whenLoaded.bind(this);
		this._remoteCallbacks = [];
		this._dispatchLoaded = this._dispatchLoaded.bind(this);
		this._loaded = false;
	}
	get conversationId(){
		return this._conversationId;
	}
	get mainPicture(){
		return this._mainPicture;
	}
	get mainChildFriendlyPicture(){
		return this._mainChildFriendlyPicture;
	}
	get name(){
		return this._name;
	}
	get loaded(){
		return this._loaded;
	}
	clicked(){
		if(this._clicked)
			this._clicked(this);
		this.dispatchEvent({type:'clicked', model:this});
	}
	whenLoaded(){
		if(this.loaded)
			return Promise.resolve(this);
		return new Promise((resolve, reject)=>{
			this._remoteCallbacks.push([resolve, reject]);
			if(this._loading){
				return;
			}
			this._loading = true;
			this._load(this._conversationId).then((roomSummary)=>{
				this._loading = false;
				this._gotRoomSummary(roomSummary);
				this._loaded = true;
				this._remoteCallbacks.forEach(r=>{
					try{
						r[0](this);
					}
					catch(err){
						console.error(err);
					}
				});
				this._remoteCallbacks = [];
				this._dispatchLoaded();
			}).catch((err)=>{
				this._loading = false;
				this._remoteCallbacks.forEach(r=>{
					try{
						r[1](err);
					}
					catch(er){
						console.error(er);
					}
				});
				this._remoteCallbacks = [];
			});
		});
	}
	_gotRoomSummary({name, mainChildFriendlyPicture, mainPicture}){
		this._name = name;
		this._mainChildFriendlyPicture = mainChildFriendlyPicture;
		this._mainPicture = mainPicture;
	}
	_dispatchLoaded(){
		this.dispatchEvent({type:'loaded'});
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
	static fromConversationId({conversationId, load, clicked}){
		return new RoomSummaryViewModel({conversationId, load, clicked});
	}
}