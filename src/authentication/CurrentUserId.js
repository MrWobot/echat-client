import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import exposeBinding from '../mvvm/exposeBinding';
import eventEnable from '../core/eventEnable';
class CurrentUserId {
	static set(value){
		if(CurrentUserId._value===value)return;
		CurrentUserId._value=value;
		CurrentUserId.bindingsHandler.changed('value', value);
		CurrentUserId._dispatchChanged(value);
	}
	static get(){
		return CurrentUserId._value;
	}
	static _dispatchChanged(userId){
		CurrentUserId.dispatchEvent({type:'changed', userId});
	}
}
eventEnable(CurrentUserId);
enableAcceptBindings(CurrentUserId);
CurrentUserId._value=null;
exposeBinding(CurrentUserId, 'value', CurrentUserId.get);
export default CurrentUserId;