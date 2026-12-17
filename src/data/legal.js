/**
 * Legal copy mirrored from expel.breed.rip on 2026-12-17.
 * Text is kept verbatim; only the email addresses are rendered as links.
 */

export const legalDocs = {
  terms: {
    slug: 'terms',
    title: 'Terms of Service',
    updated: 'Last updated March 30, 2026',
    sections: [
      {
        id: 'agreement',
        heading: 'Agreement',
        icon: 'file',
        blocks: [
          {
            type: 'p',
            text: 'By visiting ("Expel") or inviting ("Expel Bot") to your Discord or logging into our website ("expel.breed.rip"), you agree and consent to the terms displayed on this page, including our policies (Privacy Policy). When we state "Expel", "we", "us", and "our" in these terms, we mean Expel, operated by Axero. "Services" refers to the services provided by Expel to users.',
          },
          {
            type: 'p',
            text: 'If any information stated here seems misleading, please contact us at bore@egirl.help',
          },
        ],
      },
      {
        id: 'disclaimer',
        heading: 'Disclaimer',
        icon: 'alert',
        blocks: [
          {
            type: 'p',
            text: "You may not use Expel to violate any applicable laws or regulations as well as Discord's Terms of Service and Community Guidelines. If you encounter individuals or communities doing so, please send an email to bore@egirl.help. If you are refunded under any circumstances, your Discord account may be subject to blacklist and a ban from all of our services.",
          },
        ],
      },
      {
        id: 'website',
        heading: 'Expel website usage',
        icon: 'globe',
        blocks: [
          {
            type: 'p',
            text: 'You are required to be compliant with the terms shown on this page. You are not to do any of the following:',
          },
          {
            type: 'ul',
            items: [
              'Malicious attempts of exploiting the website.',
              'Malicious use of the website.',
              'Scraping content on this website for malicious use.',
              'Framing a portion or all of the website.',
              "Copy Expel's website and claiming it as your own work.",
              'Commands labeled as 18+ shall only be used by users 18+, anybody under 18 using these commands are subject to blacklist.',
            ],
          },
        ],
      },
      {
        id: 'bot',
        heading: 'Expel bot usage',
        icon: 'bot',
        blocks: [
          { type: 'p', text: 'You are not to do any of the following:' },
          {
            type: 'ul',
            items: [
              'Violate the Discord Terms of Service.',
              "Copy Expel's services or features.",
              "Assist anyone in copying Expel's services or features.",
              'Abuse or exploit Expel or any of our services.',
              'Run a Discord Server that has been terminated repeatedly.',
            ],
          },
        ],
      },
      {
        id: 'termination',
        heading: 'Termination',
        icon: 'ban',
        blocks: [
          {
            type: 'p',
            text: 'We reserve the right to terminate your access to our services immediately (under our sole discretion) without prior notice or liability for any reason (including, but not limited to, a breach of the terms).',
          },
        ],
      },
      {
        id: 'indemnity',
        heading: 'Indemnity',
        icon: 'shield',
        blocks: [
          {
            type: 'p',
            text: 'You shall indemnify us against all liabilities, costs, expenses, damages and losses (including any direct, indirect or consequential losses, loss of profit, loss of reputation and all interest, penalties and legal and other reasonable professional costs and expenses) suffered or incurred by you arising out of or in connection with your use of the service, or a breach of the terms.',
          },
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to the Terms of Service',
        icon: 'refresh',
        blocks: [
          {
            type: 'p',
            text: 'We can update these terms at any time without notice. Continuing to use our services after any changes will mean that you agree with these terms and violation of our terms of service could result in a permanent ban across all of our services.',
          },
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    updated: 'Last updated March 30, 2026',
    sections: [
      {
        id: 'overview',
        heading: 'Overview',
        icon: 'eye',
        blocks: [
          {
            type: 'p',
            text: 'Any information we collect is not used in any malicious manner. If anything shown seems misleading, please contact us at bore@egirl.help',
          },
        ],
      },
      {
        id: 'collection',
        heading: 'Information we collect',
        icon: 'database',
        blocks: [
          {
            type: 'ul',
            items: [
              'Guild IDs',
              'Guild Names',
              'Channel IDs',
              'Role IDs',
              'User IDs',
              'Message Timestamps',
              'Message IDs',
              'Past Avatars',
              'Nicknames and Usernames',
              'Message content when a command is ran (stored for a max of 14 days)',
              'Last deleted message content (stored for a max of 2 hours or less)',
              'Last message edit history (stored for a max of 2 hours or less)',
              'Last Emoji Reaction History (stored for a max of 2 hours or less)',
            ],
          },
        ],
      },
      {
        id: 'usage',
        heading: 'How we use data',
        icon: 'settings',
        blocks: [
          {
            type: 'p',
            text: 'When a command is invoked, we store the message content for a maximum of 14 days for debugging purposes. We also store a maximum of 18 entries for edited messages and sniping messages that will expire in two hours or less in volatile memory.',
          },
          {
            type: 'p',
            text: 'Guild IDs, Channel IDs, Role IDs, User IDs and Message IDs are all stored for our system to aggregate values to find data.',
          },
          {
            type: 'p',
            text: 'Nickname, Username and Avatar changes are logged in order for the "namehistory" and "avatarhistory" commands to function. Users can clear this data themselves at any time.',
          },
          {
            type: 'p',
            text: 'Guild name changes are logged in order for the "gnames" command to function. Server administrators can clear this data themselves at any time.',
          },
        ],
      },
      {
        id: 'sharing',
        heading: 'Data sharing',
        icon: 'share',
        blocks: [
          {
            type: 'p',
            text: 'We do not sell or expose your information to others, and, or third parties.',
          },
        ],
      },
      {
        id: 'removal',
        heading: 'Data removal',
        icon: 'trash',
        blocks: [
          {
            type: 'p',
            text: 'Email bore@egirl.help for all of your data that we are currently storing. Response times may vary and could take up to 7 days.',
          },
        ],
      },
      {
        id: 'storage',
        heading: 'Data storage and backups',
        icon: 'server',
        blocks: [
          {
            type: 'p',
            text: 'Our primary data storage is located in Ashburn, Virginia. For redundancy and disaster recovery, we maintain replicated backups across data centers in Secaucus, New Jersey.',
          },
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to the Privacy Policy',
        icon: 'refresh',
        blocks: [
          {
            type: 'p',
            text: 'We can update these terms at any time without notice. Continuing to use our services after any changes will mean that you agree with these terms and violation of our terms of service could result in a permanent ban across all of our services.',
          },
        ],
      },
    ],
  },
}
