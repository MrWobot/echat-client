import ConstantsClientOnly from '../../constants/ClientOnly';
export default function _canBeGroupedConversationDefault(group, message){
	if(group.userId!==message.userId)
		return false;
	if(message.sentAt<group.sentAtOldest){
		return group.sentAtOldest - message.sentAt <= ConstantsClientOnly.MAX_DELAY_INCLUDE_IN_GROUP;
	}
	if(message.sentAt < group.sentAtLatest){
		return true;
	}
	return message.sentAt - group.sentAtLatest <= ConstantsClientOnly.MAX_DELAY_INCLUDE_IN_GROUP;
}