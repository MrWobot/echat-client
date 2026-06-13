import Urls from '../urls/Urls';
import eventEnable from '../core/eventEnable';
import GroupedCallbacks from '../core/GroupedCallbacks';
import TicketedSender from '../core/TicketedSender';
import isNullOrUndefined from '../core/isNullOrUndefined';
import VirtualSocketMessage from '../messages/VirtualSocketMessage';
import NativeVirtualSockets from '../native/NativeVirtualSockets';
import NativeAPI from './NativeAPI';

import {
	MessageTypes,
	} from '../messages';
	console.log('MESSAGE');
	console.log(MessageTypes);
const TIMEOUT_MILLISECONDS = 3000;
class EChatNativeAPI{
	static _incomingMessage({message}){
		console.log(message);
		EChatNativeAPI.dispatchEvent({type:'message', message});
		switch(message[MessageTypes.type]){
		}
	}
}
eventEnable(EChatNativeAPI);
NativeAPI.addEventListener('message', EChatNativeAPI._incomingMessage);
export default EChatNativeAPI;