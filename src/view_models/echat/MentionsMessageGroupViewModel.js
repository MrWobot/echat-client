import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import IgnoresManager from '../../ignores/IgnoresManager';
import MessageGroupViewModel from './MessageGroupViewModel';
export default class MentionsMessageGroupViewModel extends MessageGroupViewModel{
	constructor({message, remove}){
		super({message, remove});
	}
	get latestMessage(){
		return this._messages[0];
	}
	get seen(){
		return this._messages[0].seen;
	}
}