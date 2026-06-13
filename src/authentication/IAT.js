import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import exposeBinding from '../mvvm/exposeBinding';
import eventEnable from '../core/eventEnable';
class IAT {
	static set(value){
		if(IAT._value===value)return;
		IAT._value=value;
		IAT.bindingsHandler.changed('value', value);
		IAT.dispatchEvent({type:'changed', iat:value});
	}
	static get(){
		return IAT._value;
	}
}
eventEnable(IAT);
enableAcceptBindings(IAT);
IAT._value=null;
exposeBinding(IAT, 'value', IAT.get);
export default IAT;