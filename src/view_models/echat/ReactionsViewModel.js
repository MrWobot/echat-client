import ReactionsGroupViewModel from './ReactionsGroupViewModel';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
export default function ReactionsViewModel({disposed, reactions, toggle}){
	const self = this;
	eventEnable(self);
	let mapCodeToReactionsGroup;
	let mapMultimediaTokenToReactionsGroup;
	const dispatchAddGroup = (model)=>
		this.dispatchEvent({type:'addGroup', model});
	const clickedReactionsGroup = (reactionsGroup)=>toggle(reactionsGroup);
	self.add = (messageReaction)=>{
		const {code, multimediaToken, userId}= messageReaction;
		const hasMultimediaToken = !isNullOrUndefined(multimediaToken);
		const hasCode = !isNullOrUndefined(code);
		if(!(hasMultimediaToken||hasCode)){
			return;
		}
		let reactionsGroup;
		if(hasCode){
			if(!mapCodeToReactionsGroup)
			{
				mapCodeToReactionsGroup = new Map();
			}
			else
			{
				reactionsGroup = mapCodeToReactionsGroup.get(code);
			}
			if(!reactionsGroup){
				reactionsGroup = new ReactionsGroupViewModel({code, clicked:clickedReactionsGroup});
				mapCodeToReactionsGroup.set(code, reactionsGroup);
				dispatchAddGroup(reactionsGroup);
			}
		}
		else{
			if(!mapMultimediaTokenToReactionsGroup){
				mapMultimediaTokenToReactionsGroup = new Map();
			}
			else
			{
				reactionsGroup = mapMultimediaTokenToReactionsGroup.get(multimediaToken);
			}
			if(!reactionsGroup){
				reactionsGroup = new ReactionsGroupViewModel({multimediaToken, clicked:clickedReactionsGroup});
				mapMultimediaTokenToReactionsGroup.set(multimediaToken, reactionsGroup);
				dispatchAddGroup(reactionsGroup);
			}
		}
		reactionsGroup.add(userId);
	};
	self.remove = (messageReaction)=>{
		const {code, multimediaToken, userId}= messageReaction;
		const hasMultimediaToken = !isNullOrUndefined(multimediaToken);
		const hasCode = !isNullOrUndefined(code);
		if(!(hasMultimediaToken||hasCode)){
			return;
		}
		let reactionsGroup;
		if(hasCode){
			if(!mapCodeToReactionsGroup)return;
			reactionsGroup = mapCodeToReactionsGroup.get(code);
		}
		else{
			if(!mapMultimediaTokenToReactionsGroup)return;
			reactionsGroup = mapMultimediaTokenToReactionsGroup.get(multimediaToken);
		}
		if(!reactionsGroup)
			return;
		reactionsGroup.remove(userId);
		if(reactionsGroup.size>0)
			return;
		reactionsGroup.dispose();
		if(hasCode){
			mapCodeToReactionsGroup.delete(code);
			if(mapCodeToReactionsGroup.size<1){
				mapCodeToReactionsGroup = null;
				if(!mapMultimediaTokenToReactionsGroup){
					self.dispose();
					return;
				}
			}
		}
		else{
			mapMultimediaTokenToReactionsGroup.delete(code);
			if(mapMultimediaTokenToReactionsGroup.size<1){
				mapMultimediaTokenToReactionsGroup = null;
				if(!mapCodeToReactionsGroup){
					self.dispose();
					return;
				}
			}
		}
	};
	self.dispose = ()=>{
		const d = m=>{
			if(!m)return;
			Array.from(m.values()).forEach(r=>r?.dispose());
			m.clear();
		};
		d(mapCodeToReactionsGroup);
		d(mapMultimediaTokenToReactionsGroup);
		disposed();
	};
	if(reactions){
		reactions.forEach(self.add);
	}
	let reactionsGroups;
	if(mapCodeToReactionsGroup){
		reactionsGroups = Array.from(mapCodeToReactionsGroup.values());
		if(mapMultimediaTokenToReactionsGroup){
			reactionsGroups = reactionsGroups.concat(Array.from(mapMultimediaTokenToReactionsGroup.values()));
		}
	}
	else{
		if(mapMultimediaTokenToReactionsGroup){
			reactionsGroups = Array.from(mapMultimediaTokenToReactionsGroup.values());	
		}
	}
	self.reactionsGroups = reactionsGroups;
};