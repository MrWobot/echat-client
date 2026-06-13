import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
import RoomsMenuPopularViewModel from './RoomsMenuPopularViewModel';
import RoomsMenuPinnedViewModel from './RoomsMenuPinnedViewModel';
import RoomsMenuMineViewModel from './RoomsMenuMineViewModel';
import RoomsMenuJoinedViewModel from './RoomsMenuJoinedViewModel';
import RoomsMenuRecentViewModel from './RoomsMenuRecentViewModel';
import RoomsMenuSearchViewModel from './RoomsMenuSearchViewModel';
import RoomsMenuCreateViewModel from './RoomsMenuCreateViewModel';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import RoomsMenuShowing from '../../enums/RoomsMenuShowing';
import EChatUserAPI from '../../api/EChatUserAPI';

import RoomViewModel from './RoomViewModel';
let params, instance;
export default class RoomsMenuViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new RoomsMenuViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	constructor({api, goToMessage, showRoom}){
		eventEnable(this);
		this.dispose = this.dispose.bind(this);
		this._hide = this._hide.bind(this);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'popular', ()=>this.popular);
		const hide = this._hide;
		this._popular = new RoomsMenuPopularViewModel({api, hide});
		this._pinned = new RoomsMenuPinnedViewModel({api, hide});
		this._mine = new RoomsMenuMineViewModel({api, hide});
		this._joined = new RoomsMenuJoinedViewModel({api, hide});
		this._search = new RoomsMenuSearchViewModel({api, hide, goToMessage, showRoom});
		this._recent = new RoomsMenuRecentViewModel({api, hide});
		this._create = new RoomsMenuCreateViewModel({api, hide, showRoom});
		this.show = this.show.bind(this);
		exposeBinding(this, 'showing', ()=>this.showing, (value)=>this.showing = value);
		this._mapShowingToModel = new Map();
		const S = RoomsMenuShowing;
		[
			[S.Popular, this._popular],
			[S.Pinned, this._pinned],
			[S.Mine, this._mine],
			[S.Joined, this._joined],
			[S.Recent, this._recent],
			[S.Search, this._search],
			[S.Create, this._create]
		].forEach(p=>this._mapShowingToModel.set(p[0], p[1]));
		this.showing = RoomsMenuShowing.Popular;
	}
	get showing(){
		return this._showing;
	}
	set showing(value){
		if(this._showing===value)return;
		this._showing = value;
		this.bindingsHandler.changed('showing', value);
		const load = this._mapShowingToModel.get(value)?.load;
		if(load)load();       
	}
	get popular(){
		return this._popular;
	}
	get pinned(){
		return this._pinned;
	}
	get mine(){
		return this._mine;
	}
	get joined(){
		return this._joined;
	}
	get recent(){
		return this._recent;
	}
	get search(){
		return this._search;
	}
	get create(){
		return this._create;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	show(){
		this.visible = true;
	}
	_hide(){
		this.visible = false;
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
}
exposeBinding(RoomsMenuViewModel, 'instance', ()=>instance);